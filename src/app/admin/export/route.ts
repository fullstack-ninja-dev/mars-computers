import { getStaffAccess } from "@/lib/staff-access";
import { exportStockCsv } from "../../../lib/stock-csv-export";

export const dynamic = "force-dynamic";

const headers = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
};

export async function GET() {
  const access = await getStaffAccess();
  if (!access) return new Response("Staff access required.", { status: 403, headers });
  try {
    const first = await access.client.from("products")
      .select("sku,status,availability", { count: "exact" })
      .order("sku").order("id").range(0, 499);
    if (first.error || !Array.isArray(first.data)
      || !Number.isSafeInteger(first.count) || first.count === null || first.count < 0) {
      return new Response("Export unavailable.", { status: 503, headers });
    }
    if (first.count > 2000) {
      return new Response("Export exceeds 2,000 products. No partial file was produced.", {
        status: 422, headers,
      });
    }
    const rows = [...first.data];
    const total = first.count;
    for (let offset = 500; offset < total; offset += 500) {
      const next = await access.client.from("products")
        .select("sku,status,availability", { count: "exact" })
        .order("sku").order("id").range(offset, Math.min(offset + 499, total - 1));
      if (next.error || !Array.isArray(next.data) || next.count !== total) {
        return new Response("Catalogue changed or export failed. Retry the export.", { status: 409, headers });
      }
      rows.push(...next.data);
    }
    if (rows.length !== total) {
      return new Response("Incomplete export. No file was produced.", { status: 409, headers });
    }
    const csv = exportStockCsv(rows);
    if (csv === null) {
      return new Response("Catalogue contains unsupported or duplicate CSV fields. No file was produced.", {
        status: 422, headers,
      });
    }
    return new Response(csv, {
      headers: {
        ...headers,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="mars-stock-publication.csv"',
      },
    });
  } catch {
    return new Response("Export unavailable.", { status: 503, headers });
  }
}