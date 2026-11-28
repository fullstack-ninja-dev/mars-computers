import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  access: vi.fn(), from: vi.fn(), select: vi.fn(), order: vi.fn(), range: vi.fn(),
}));
vi.mock("@/lib/staff-access", () => ({ getStaffAccess: mocks.access }));
import { GET } from "./route";

const row = (index: number) => ({
  sku: `DEMO-${index}`, status: "draft", availability: "enquire",
});

beforeEach(() => {
  vi.resetAllMocks();
  const query = { select: mocks.select, order: mocks.order, range: mocks.range };
  mocks.from.mockReturnValue(query);
  mocks.select.mockReturnValue(query);
  mocks.order.mockReturnValue(query);
  mocks.access.mockResolvedValue({ client: { from: mocks.from }, role: "staff" });
  mocks.range.mockResolvedValue({ data: [row(1)], count: 1, error: null });
});

describe("protected stock CSV download", () => {
  it("denies unauthenticated or disabled staff access without a database query", async () => {
    mocks.access.mockResolvedValue(null);
    const response = await GET();
    expect(response.status).toBe(403);
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("exports stock fields only with private download headers", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/csv; charset=utf-8");
    expect(response.headers.get("Content-Disposition")).toContain("mars-stock-publication.csv");
    expect(response.headers.get("Referrer-Policy")).toBe("no-referrer");
    expect(await response.text()).toBe('sku,status,availability\r\n"DEMO-1","draft","enquire"\r\n');
    expect(mocks.select).toHaveBeenCalledWith("sku,status,availability", { count: "exact" });
  });

  it("fetches bounded pages and verifies complete results", async () => {
    mocks.range.mockResolvedValueOnce({
      data: Array.from({ length: 500 }, (_, index) => row(index)),
      count: 501, error: null,
    }).mockResolvedValueOnce({ data: [row(500)], count: 501, error: null });
    expect((await GET()).status).toBe(200);
    expect(mocks.range.mock.calls).toEqual([[0, 499], [500, 500]]);
  });

  it("rejects oversized and silently capped results", async () => {
    mocks.range.mockResolvedValueOnce({ data: [row(1)], count: 2001, error: null });
    expect((await GET()).status).toBe(422);
    mocks.range.mockResolvedValueOnce({ data: [row(1)], count: 2, error: null });
    expect((await GET()).status).toBe(409);
  });

  it("rejects changing catalogue counts during pagination", async () => {
    mocks.range.mockResolvedValueOnce({
      data: Array.from({ length: 500 }, (_, index) => row(index)),
      count: 501, error: null,
    }).mockResolvedValueOnce({ data: [row(500)], count: 500, error: null });
    expect((await GET()).status).toBe(409);
  });

  it("rejects incompatible or formula-like SKUs instead of creating unsafe spreadsheets", async () => {
    mocks.range.mockResolvedValue({ data: [{ ...row(1), sku: "=FORMULA()" }], count: 1, error: null });
    expect((await GET()).status).toBe(422);
  });

  it("fails generically on provider exceptions and missing counts", async () => {
    mocks.range.mockRejectedValueOnce(new Error("Sensitive details"));
    const response = await GET();
    expect(response.status).toBe(503);
    expect(await response.text()).toBe("Export unavailable.");
    mocks.range.mockResolvedValueOnce({ data: [], count: null, error: null });
    expect((await GET()).status).toBe(503);
  });
});