import { previewStockCsv, type StockCsvRow } from "./stock-csv";

export function exportStockCsv(
  rows: Array<Pick<StockCsvRow, "sku" | "status" | "availability">>,
): string | null {
  if (rows.length > 2000) return null;
  const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;
  for (const row of rows) {
    if (![row.sku, row.status, row.availability].every(value => typeof value === "string")) {
      return null;
    }
  }
  const csv = "sku,status,availability\r\n"
    + rows.map(row => [row.sku, row.status, row.availability].map(quote).join(",")).join("\r\n")
    + (rows.length ? "\r\n" : "");
  if (!rows.length) return csv;
  // Keep exports compatible with preview and prevent spreadsheet formulas.
  const preview = previewStockCsv(csv);
  return preview.errors.length || preview.rows.length !== rows.length ? null : csv;
}