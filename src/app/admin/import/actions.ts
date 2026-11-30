"use server";

import { getStaffAccess } from "@/lib/staff-access";
import { previewStockCsv } from "@/lib/stock-csv";
import { matchStockCsv, type StockMatchResult } from "@/lib/stock-csv-match";

export async function checkStockCsv(
  _previous: StockMatchResult,
  formData: FormData,
): Promise<StockMatchResult> {
  const failure = (message: string, errors: string[] = []): StockMatchResult => ({
    state: "error", message, errors: errors.slice(0, 100), rows: [],
  });
  const access = await getStaffAccess();
  if (!access) return failure("Current staff access is required.");
  if (formData.get("confirmed") !== "yes") {
    return failure("Confirm that this CSV may be sent for a read-only database comparison.");
  }
  const source = formData.get("source");
  if (typeof source !== "string") return failure("Enter CSV text.");
  const preview = previewStockCsv(source);
  if (preview.errors.length) return failure("Correct every CSV error before matching.", preview.errors);

  try {
    // Session RLS applies. No prices, descriptions, membership data or privileged client.
    const first = await access.client.from("products")
      .select("sku,status,availability", { count: "exact" })
      .order("sku").order("id").range(0, 499);
    if (first.error || !Array.isArray(first.data) || first.count === null
      || !Number.isSafeInteger(first.count) || first.count < 0) {
      return failure("Catalogue comparison unavailable.");
    }
    const total = first.count;
    if (total > 2000) return failure("Catalogue exceeds the 2,000-product comparison limit. No partial comparison produced.");
    const rows = [...first.data];
    for (let offset = 500; offset < total; offset += 500) {
      const next = await access.client.from("products")
        .select("sku,status,availability", { count: "exact" })
        .order("sku").order("id").range(offset, Math.min(offset + 499, total - 1));
      if (next.error || !Array.isArray(next.data) || next.count !== total) {
        return failure("Catalogue changed or comparison failed. Retry the check.");
      }
      rows.push(...next.data);
    }
    if (rows.length !== total) return failure("Incomplete catalogue read. No comparison produced.");
    return matchStockCsv(source, rows);
  } catch {
    // Never return provider diagnostics or log submitted CSV.
    return failure("Catalogue comparison unavailable.");
  }
}