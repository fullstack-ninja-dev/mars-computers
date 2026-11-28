export type StockCsvRow = {
  line: number;
  sku: string;
  status: "draft" | "published" | "archived";
  availability: "in_stock" | "limited_stock" | "out_of_stock" | "enquire";
};
export type StockCsvPreview = { rows: StockCsvRow[]; errors: string[] };

const maximumBytes = 1_000_000;
const maximumRows = 2000;

// Supports quoted commas, CRLF, embedded newlines and escaped quotes.
// Strictly reject trailing characters after a closing quote.
export function previewStockCsv(source: string): StockCsvPreview {
  const rows: StockCsvRow[] = [];
  const errors: string[] = [];
  if (new TextEncoder().encode(source).length > maximumBytes) {
    return { rows, errors: ["CSV exceeds the 1 MB preview limit."] };
  }
  const text = source.replace(/^\uFEFF/, "");
  const records: Array<{ line: number; cells: string[] }> = [];
  let cells: string[] = [];
  let field = "";
  let quoted = false;
  let closed = false;
  let line = 1;
  let recordLine = 1;
  const fail = (message: string): StockCsvPreview => ({ rows: [], errors: [message] });
  const finishField = () => {
    cells.push(field);
    field = "";
    closed = false;
  };
  const finishRecord = () => {
    finishField();
    records.push({ line: recordLine, cells });
    cells = [];
    recordLine = line + 1;
  };

  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') { field += '"'; index++; }
        else { quoted = false; closed = true; }
      } else {
        field += char;
        if (char === "\n") line++;
      }
    } else if (char === ",") {
      finishField();
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index++;
      finishRecord();
      line++;
      if (records.length > maximumRows + 1) return fail("CSV exceeds the 2,000-row preview limit.");
    } else if (char === '"') {
      if (field.length || closed) return fail(`Line ${line}: unexpected quote.`);
      quoted = true;
    } else {
      if (closed) return fail(`Line ${line}: unexpected characters after a closing quote.`);
      field += char;
    }
    if (cells.length > 3) return fail(`Line ${recordLine}: too many columns.`);
  }
  if (quoted) return fail(`Line ${recordLine}: unclosed quoted field.`);
  if (field.length || cells.length || closed) finishRecord();
  // Ignore blank lines, not rows with explicit empty columns.
  const nonblank = records.filter(record => !(record.cells.length === 1 && record.cells[0] === ""));
  if (!nonblank.length) return fail("CSV is empty.");
  if (nonblank.length > maximumRows + 1) return fail("CSV exceeds the 2,000-row preview limit.");
  if (nonblank[0].cells.join(",") !== "sku,status,availability" || nonblank[0].cells.length !== 3) {
    return fail("Expected exactly these headers: sku,status,availability.");
  }
  const seen = new Set<string>();
  for (const record of nonblank.slice(1)) {
    const [sku, status, availability] = record.cells;
    if (record.cells.length !== 3) {
      errors.push(`Line ${record.line}: expected three columns.`);
      continue;
    }
    // Restrict SKU syntax to avoid spreadsheet formulas and ambiguous whitespace.
    if (!/^[A-Za-z0-9][A-Za-z0-9._/-]{0,99}$/.test(sku)) {
      errors.push(`Line ${record.line}: invalid SKU (1–100 letters, digits, dot, underscore, slash or hyphen; start with a letter/digit).`);
      continue;
    }
    const key = sku.toLowerCase();
    if (seen.has(key)) {
      errors.push(`Line ${record.line}: duplicate SKU.`);
      continue;
    }
    seen.add(key);
    if (!["draft", "published", "archived"].includes(status)) {
      errors.push(`Line ${record.line}: invalid publication status.`);
      continue;
    }
    if (!["in_stock", "limited_stock", "out_of_stock", "enquire"].includes(availability)) {
      errors.push(`Line ${record.line}: invalid availability.`);
      continue;
    }
    rows.push({
      line: record.line, sku,
      status: status as StockCsvRow["status"],
      availability: availability as StockCsvRow["availability"],
    });
  }
  if (!rows.length && !errors.length) errors.push("CSV has no data rows.");
  return { rows, errors };
}