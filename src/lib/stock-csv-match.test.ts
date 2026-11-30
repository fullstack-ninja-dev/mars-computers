import { describe, expect, it } from "vitest";
import { matchStockCsv } from "./stock-csv-match";

const header = "sku,status,availability\n";
const current = [
  { sku: "ONE", status: "draft" as const, availability: "enquire" as const },
  { sku: "TWO", status: "published" as const, availability: "in_stock" as const },
];

describe("read-only stock CSV matching", () => {
  it("counts changed, unchanged and missing rows without altering inputs", () => {
    const before = JSON.stringify(current);
    const result = matchStockCsv(header + "ONE,published,in_stock\nTWO,published,in_stock\nMISSING,draft,enquire", current);
    expect(result.state).toBe("ready");
    expect(result.summary).toEqual({ total: 3, changed: 1, unchanged: 1, missing: 1 });
    expect(result.rows[0]).toMatchObject({ current: "draft / enquire", proposed: "published / in_stock" });
    expect(JSON.stringify(current)).toBe(before);
  });

  it("requires exact SKU casing, without silently changing identity", () => {
    const result = matchStockCsv(header + "one,published,in_stock", current);
    expect(result.summary?.missing).toBe(1);
    expect(result.rows[0].current).toBe("No exact SKU match");
  });

  it("rejects ambiguous catalogue SKUs and unsupported stored fields", () => {
    for (const catalogue of [
      [...current, { ...current[0], sku: "one" }],
      [{ ...current[0], status: "unknown" }],
      [{ ...current[0], sku: "=FORMULA" }],
    ]) {
      const result = matchStockCsv(header + "ONE,draft,enquire", catalogue as typeof current);
      expect(result.state).toBe("error");
      expect(result.summary).toBeUndefined();
      expect(result.rows).toEqual([]);
    }
  });

  it("rejects CSV with any error rather than matching its valid subset", () => {
    const result = matchStockCsv(header + "ONE,draft,enquire\nONE,published,in_stock", current);
    expect(result.state).toBe("error");
    expect(result.errors).toContain("Line 3: duplicate SKU.");
    expect(result.rows).toEqual([]);
  });

  it("bounds displayed rows while retaining full summary counts", () => {
    const source = header + Array.from({ length: 2000 }, (_, index) => `SKU-${index},draft,enquire`).join("\n");
    const result = matchStockCsv(source, []);
    expect(result.rows).toHaveLength(25);
    expect(result.summary).toEqual({ total: 2000, changed: 0, unchanged: 0, missing: 2000 });
  });

  it("returns only allowlisted stock fields even if catalogue rows contain extras", () => {
    const catalogue = [{ ...current[0], amount_paise: "sensitive-price", description: "sensitive-description" }];
    const result = matchStockCsv(header + "ONE,published,in_stock", catalogue);
    expect(JSON.stringify(result)).not.toContain("sensitive-");
    expect(result.message).toContain("No records changed");
  });
});