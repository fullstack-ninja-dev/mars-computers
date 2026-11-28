import { describe, expect, it } from "vitest";
import { previewStockCsv } from "./stock-csv";

const header = "sku,status,availability\n";

describe("stock CSV preview", () => {
  it("accepts valid rows and preserves SKU text", () => {
    const result = previewStockCsv(header + "DEMO-1,published,in_stock");
    expect(result.errors).toEqual([]);
    expect(result.rows).toEqual([
      { line: 2, sku: "DEMO-1", status: "published", availability: "in_stock" },
    ]);
  });

  it("supports BOM, CRLF, quoted fields and blank lines", () => {
    const result = previewStockCsv('\uFEFFsku,status,availability\r\n\r\n"DEMO-1","draft","enquire"\r\n');
    expect(result.errors).toEqual([]);
    expect(result.rows[0].line).toBe(3);
  });

  it("rejects malformed quoting", () => {
    for (const row of ['"DEMO-1,published,in_stock', '"DEMO-1"x,published,in_stock', 'DEMO"1,published,in_stock']) {
      expect(previewStockCsv(header + row).errors.length).toBeGreaterThan(0);
      expect(previewStockCsv(header + row).rows).toEqual([]);
    }
  });

  it("reports duplicate SKUs case-insensitively", () => {
    const result = previewStockCsv(header + "DEMO-1,draft,enquire\ndemo-1,published,in_stock");
    expect(result.errors).toContain("Line 3: duplicate SKU.");
    expect(result.rows).toHaveLength(1);
  });

  it("rejects formulas, whitespace and invalid states", () => {
    for (const row of [
      "=SUM(1),draft,enquire", "+DEMO,draft,enquire",
      " DEMO,draft,enquire", "DEMO,deleted,enquire", "DEMO,draft,reserved",
      "DEMO,draft", "DEMO,draft,enquire,extra",
    ]) {
      expect(previewStockCsv(header + row).errors.length).toBeGreaterThan(0);
    }
  });

  it("requires exact headers and at least one data row", () => {
    for (const source of ["", header, "sku,amount_paise\nDEMO,123", "SKU,status,availability\nDEMO,draft,enquire"]) {
      expect(previewStockCsv(source).errors.length).toBeGreaterThan(0);
    }
  });

  it("enforces byte and row limits", () => {
    expect(previewStockCsv("x".repeat(1_000_001)).errors[0]).toContain("1 MB");
    const rows = Array.from({ length: 2001 }, (_, index) => `DEMO-${index},draft,enquire`);
    expect(previewStockCsv(header + rows.join("\n")).errors[0]).toContain("2,000");
    expect(previewStockCsv(header + rows.slice(0, 2000).join("\n")).rows).toHaveLength(2000);
  });

  it("tracks physical lines after embedded quoted newlines", () => {
    const result = previewStockCsv(header + '\"BAD\nSKU\",draft,enquire\nDEMO-2,published,in_stock');
    expect(result.errors[0]).toContain("Line 2: invalid SKU");
    expect(result.rows[0].line).toBe(4);
  });

  it("parses escaped quotes before applying SKU validation", () => {
    const result = previewStockCsv(header + '\"BAD\"\"SKU\",draft,enquire');
    expect(result.errors[0]).toContain("invalid SKU");
    expect(result.errors[0]).not.toContain("unexpected quote");
  });

  it("enforces UTF-8 byte limits rather than character counts", () => {
    expect(previewStockCsv("é".repeat(500001)).errors[0]).toContain("1 MB");
  });

  it("handles quoted delimiters without treating them as extra columns", () => {
    const result = previewStockCsv(header + '"DEMO,1",draft,enquire');
    expect(result.errors[0]).toContain("invalid SKU");
    expect(result.errors.join(" ")).not.toContain("three columns");
  });
});