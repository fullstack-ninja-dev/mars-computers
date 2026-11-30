import { previewStockCsv, type StockCsvRow } from "./stock-csv";
import { exportStockCsv } from "./stock-csv-export";

type CurrentStock = Pick<StockCsvRow, "sku" | "status" | "availability">;
export type StockMatchResult = {
  state: "idle" | "error" | "ready";
  message: string;
  errors: string[];
  summary?: { total: number; changed: number; unchanged: number; missing: number };
  rows: Array<{
    line: number;
    sku: string;
    outcome: "changed" | "unchanged" | "missing";
    current: string;
    proposed: string;
  }>;
};

export const initialStockMatch: StockMatchResult = {
  state: "idle", message: "", errors: [], rows: [],
};

export function matchStockCsv(source: string, catalogue: CurrentStock[]): StockMatchResult {
  const preview = previewStockCsv(source);
  const failure = (message: string, errors: string[] = []): StockMatchResult => ({
    state: "error", message, errors: errors.slice(0, 100), rows: [],
  });
  if (preview.errors.length) return failure("Correct every CSV error before matching.", preview.errors);
  // Reuse export validation to reject ambiguous SKUs and unsupported catalogue values.
  if (exportStockCsv(catalogue) === null) {
    return failure("Catalogue contains unsupported or ambiguous stock fields. No comparison produced.");
  }
  const bySku = new Map(catalogue.map(row => [row.sku, row]));
  const summary = { total: preview.rows.length, changed: 0, unchanged: 0, missing: 0 };
  const rows: StockMatchResult["rows"] = [];
  for (const row of preview.rows) {
    // Database SKU identity is case-sensitive. Never silently change submitted casing.
    const current = bySku.get(row.sku);
    const outcome = !current ? "missing"
      : current.status === row.status && current.availability === row.availability ? "unchanged" : "changed";
    summary[outcome]++;
    if (rows.length < 25) rows.push({
      line: row.line, sku: row.sku, outcome,
      current: current ? `${current.status} / ${current.availability}` : "No exact SKU match",
      proposed: `${row.status} / ${row.availability}`,
    });
  }
  return {
    state: "ready",
    message: "Read-only comparison complete. No records changed. This is not an import authorization or a transactional snapshot.",
    errors: [], summary, rows,
  };
}