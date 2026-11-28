import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const mocks = vi.hoisted(() => ({
  access: vi.fn(), from: vi.fn(), select: vi.fn(), order: vi.fn(), limit: vi.fn(),
}));
vi.mock("@/lib/staff-access", () => ({ getStaffAccess: mocks.access }));
vi.mock("../../actions", () => ({ createDraftProduct: "/mock-create-draft" }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));
import NewProductPage from "./page";

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("STAFF_WRITES_ENABLED", "true");
  const query = { select: mocks.select, order: mocks.order, limit: mocks.limit };
  mocks.from.mockReturnValue(query);
  mocks.select.mockReturnValue(query);
  mocks.order.mockReturnValue(query);
  mocks.access.mockResolvedValue({ client: { from: mocks.from }, role: "staff" });
  mocks.limit.mockResolvedValue({
    data: [{ id: "20000000-0000-4000-8000-000000000001", name: "Memory" }],
    error: null,
  });
});
afterEach(() => vi.unstubAllEnvs());

describe("draft creation page", () => {
  it("requires current staff access before querying categories", async () => {
    mocks.access.mockResolvedValue(null);
    await expect(NewProductPage()).rejects.toThrow("REDIRECT:/dealer/login");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("renders no creation form while writes are disabled", async () => {
    vi.stubEnv("STAFF_WRITES_ENABLED", "false");
    const html = renderToStaticMarkup(await NewProductPage());
    expect(html).toContain("Product creation is disabled");
    expect(html).not.toContain("<form");
    expect(html).not.toContain('name="confirmed"');
  });

  it("renders bounded category choices without private-price fields", async () => {
    const html = renderToStaticMarkup(await NewProductPage());
    expect(mocks.limit).toHaveBeenCalledWith(100);
    expect(mocks.select).toHaveBeenCalledWith("id,name");
    expect(html).toContain("Memory");
    expect(html).toContain('name="confirmed"');
    expect(html).toContain("Create draft");
    expect(html).not.toContain('name="amount_paise"');
    expect(html).not.toContain('name="status"');
    expect(html).not.toContain('name="approved"');
  });

  it("escapes category names rather than treating them as markup", async () => {
    mocks.limit.mockResolvedValue({
      data: [{ id: "synthetic-category", name: "<script>unsafe</script>" }], error: null,
    });
    const html = renderToStaticMarkup(await NewProductPage());
    expect(html).toContain("&lt;script&gt;unsafe&lt;/script&gt;");
    expect(html).not.toContain("<script>unsafe");
  });

  it("renders no form for empty, rejected, or unavailable category reads", async () => {
    mocks.limit.mockResolvedValueOnce({ data: [], error: null });
    mocks.limit.mockResolvedValueOnce({
      data: [{ id: "stale", name: "stale-sensitive-category" }],
      error: { message: "sensitive-provider-error" },
    });
    mocks.limit.mockRejectedValueOnce(new Error("sensitive-provider-error"));
    for (let attempt = 0; attempt < 3; attempt++) {
      const html = renderToStaticMarkup(await NewProductPage());
      expect(html).toContain("Categories are unavailable.");
      expect(html).not.toContain("<form");
      expect(html).not.toContain("sensitive-");
    }
  });
});