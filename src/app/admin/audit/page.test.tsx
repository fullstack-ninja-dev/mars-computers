import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const mocks = vi.hoisted(() => ({
  access: vi.fn(), from: vi.fn(), select: vi.fn(), order: vi.fn(), limit: vi.fn(),
}));
vi.mock("@/lib/staff-access", () => ({ getStaffAccess: mocks.access }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));
import AuditPage from "./page";

beforeEach(() => {
  vi.resetAllMocks();
  const query = { select: mocks.select, order: mocks.order, limit: mocks.limit };
  mocks.from.mockReturnValue(query);
  mocks.select.mockReturnValue(query);
  mocks.order.mockReturnValue(query);
  mocks.access.mockResolvedValue({ client: { from: mocks.from }, role: "owner" });
  mocks.limit.mockResolvedValue({ data: [], error: null });
});

describe("owner audit page", () => {
  it("rejects unauthorized access before reading audit records", async () => {
    mocks.access.mockResolvedValue(null);
    await expect(AuditPage()).rejects.toThrow("REDIRECT:/dealer/login");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("denies active non-owner staff independently of navigation", async () => {
    mocks.access.mockResolvedValue({ client: { from: mocks.from }, role: "staff" });
    await expect(AuditPage()).rejects.toThrow("REDIRECT:/admin");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("renders an empty owner view with a bounded query", async () => {
    const html = renderToStaticMarkup(await AuditPage());
    expect(html).toContain("No change records available.");
    expect(mocks.limit).toHaveBeenCalledWith(100);
    expect(mocks.select).toHaveBeenCalledWith("id,product_id,action,changed_fields,created_at");
  });

  it("escapes database fields without rendering values or actor identities", async () => {
    mocks.limit.mockResolvedValue({
      data: [{
        id: 1, product_id: "synthetic-product", action: "update",
        changed_fields: ["<script>unsafe</script>"], created_at: "2026-11-27T12:00:00Z",
        actor_id: "private-actor", amount_paise: 987654,
      }],
      error: null,
    });
    const html = renderToStaticMarkup(await AuditPage());
    expect(html).toContain("&lt;script&gt;unsafe&lt;/script&gt;");
    expect(html).not.toContain("<script>unsafe");
    expect(html).not.toContain("private-actor");
    expect(html).not.toContain("987654");
  });

  it("does not expose stale records or provider errors on query failure", async () => {
    mocks.limit.mockResolvedValueOnce({
      data: [{ id: 1, action: "sensitive-stale-record" }],
      error: { message: "sensitive-provider-message" },
    });
    mocks.limit.mockRejectedValueOnce(new Error("sensitive-provider-message"));
    for (let attempt = 0; attempt < 2; attempt++) {
      const html = renderToStaticMarkup(await AuditPage());
      expect(html).toContain("Change records are unavailable.");
      expect(html).not.toContain("sensitive-");
    }
  });
});