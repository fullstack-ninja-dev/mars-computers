import { beforeEach, describe, expect, it, vi } from "vitest";
import { initialStockMatch } from "@/lib/stock-csv-match";

const mocks = vi.hoisted(() => ({
  access: vi.fn(), from: vi.fn(), select: vi.fn(), order: vi.fn(), range: vi.fn(),
}));
vi.mock("@/lib/staff-access", () => ({ getStaffAccess: mocks.access }));
import { checkStockCsv } from "./actions";

const row = { sku: "ONE", status: "draft", availability: "enquire" };
function form(source = "sku,status,availability\nONE,published,in_stock") {
  const value = new FormData();
  value.set("source", source);
  value.set("confirmed", "yes");
  return value;
}
beforeEach(() => {
  vi.resetAllMocks();
  const query = { select: mocks.select, order: mocks.order, range: mocks.range };
  mocks.from.mockReturnValue(query);
  mocks.select.mockReturnValue(query);
  mocks.order.mockReturnValue(query);
  mocks.access.mockResolvedValue({ client: { from: mocks.from }, role: "staff" });
  mocks.range.mockResolvedValue({ data: [row], count: 1, error: null });
});

describe("read-only CSV comparison action (mocked backend)", () => {
  it("denies missing staff before any catalogue read", async () => {
    mocks.access.mockResolvedValue(null);
    const result = await checkStockCsv(initialStockMatch, form());
    expect(result.state).toBe("error");
    expect(result.message).toContain("staff access");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("requires explicit confirmation and server-valid CSV before queries", async () => {
    const unconfirmed = form();
    unconfirmed.delete("confirmed");
    for (const input of [unconfirmed, form("invalid"), form("x".repeat(1_000_001))]) {
      expect((await checkStockCsv(initialStockMatch, input)).state).toBe("error");
    }
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("ignores forged fields and selects only allowed stock data", async () => {
    const input = form();
    input.set("amount_paise", "999999");
    input.set("role", "owner");
    const result = await checkStockCsv(initialStockMatch, input);
    expect(result.summary?.changed).toBe(1);
    expect(mocks.select).toHaveBeenCalledWith("sku,status,availability", { count: "exact" });
    expect(mocks.range).toHaveBeenCalledWith(0, 499);
    expect(JSON.stringify(result)).not.toContain("999999");
  });

  it("reads bounded complete pages and produces a comparison only when complete", async () => {
    const page = Array.from({ length: 500 }, (_, index) => ({ ...row, sku: `SKU-${index}` }));
    mocks.range.mockResolvedValueOnce({ data: page, count: 501, error: null });
    mocks.range.mockResolvedValueOnce({ data: [row], count: 501, error: null });
    const result = await checkStockCsv(initialStockMatch, form());
    expect(result.state).toBe("ready");
    expect(mocks.range.mock.calls).toEqual([[0, 499], [500, 500]]);
  });

  it("rejects missing counts, oversized catalogues and incomplete responses", async () => {
    for (const response of [
      { data: [row], count: null, error: null },
      { data: [row], count: 2001, error: null },
      { data: [], count: 1, error: null },
      { data: [row], count: -1, error: null },
      { data: null, count: 1, error: null },
    ]) {
      mocks.range.mockResolvedValueOnce(response);
      const result = await checkStockCsv(initialStockMatch, form());
      expect(result.state).toBe("error");
      expect(result.rows).toEqual([]);
      expect(result.summary).toBeUndefined();
    }
  });

  it("rejects changing counts and provider errors without diagnostic disclosure", async () => {
    const page = Array.from({ length: 500 }, (_, index) => ({ ...row, sku: `SKU-${index}` }));
    mocks.range.mockResolvedValueOnce({ data: page, count: 501, error: null });
    mocks.range.mockResolvedValueOnce({ data: [row], count: 502, error: null });
    expect((await checkStockCsv(initialStockMatch, form())).state).toBe("error");
    mocks.range.mockResolvedValueOnce({ data: [row], count: 1, error: { message: "sensitive-provider" } });
    mocks.range.mockRejectedValueOnce(new Error("sensitive-provider"));
    for (let index = 0; index < 2; index++) {
      const result = await checkStockCsv(initialStockMatch, form());
      expect(result.state).toBe("error");
      expect(JSON.stringify(result)).not.toContain("sensitive-provider");
    }
  });
});