import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const mocks = vi.hoisted(() => ({
  access: vi.fn(), from: vi.fn(), select: vi.fn(), eq: vi.fn(), single: vi.fn(),
}));
vi.mock("@/lib/staff-access", () => ({ getStaffAccess: mocks.access }));
vi.mock("../../actions", () => ({ updateProductDetails: "/mock-update-details" }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));
import ProductEditPage from "./page";

const id = "30000000-0000-4000-8000-000000000001";
const input = () => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("STAFF_WRITES_ENABLED", "true");
  const query = { select: mocks.select, eq: mocks.eq, maybeSingle: mocks.single };
  mocks.from.mockReturnValue(query);
  mocks.select.mockReturnValue(query);
  mocks.eq.mockReturnValue(query);
  mocks.access.mockResolvedValue({ client: { from: mocks.from }, role: "staff" });
  mocks.single.mockResolvedValue({
    data: {
      id, sku: "DEMO-1", name: "<script>unsafe</script>", brand: "", model: "",
      description: "Public details", specifications: { Capacity: "16 GB" },
      updated_at: "2026-11-27T12:00:00Z", amount_paise: "987654321",
    },
    error: null,
  });
});
afterEach(() => vi.unstubAllEnvs());

describe("public product editor page", () => {
  it("requires staff access before reading product fields", async () => {
    mocks.access.mockResolvedValue(null);
    await expect(ProductEditPage(input())).rejects.toThrow("REDIRECT:/dealer/login");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("rejects invalid identifiers before querying", async () => {
    await expect(ProductEditPage({ params: Promise.resolve({ id: "../bad" }) }))
      .rejects.toThrow("REDIRECT:/admin?error=invalid");
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("renders escaped public fields, confirmation and the last-seen timestamp only", async () => {
    const html = renderToStaticMarkup(await ProductEditPage(input()));
    expect(html).toContain("&lt;script&gt;unsafe&lt;/script&gt;");
    expect(html).not.toContain("<script>unsafe");
    expect(html).not.toContain("987654321");
    expect(html).toContain('name="confirmed"');
    expect(html).toContain('name="updated_at"');
    expect(mocks.eq).toHaveBeenCalledWith("id", id);
    expect(mocks.select).toHaveBeenCalledWith("id,name,sku,brand,model,description,specifications,updated_at");
  });

  it("disables editable controls and omits save/confirmation when writes are off", async () => {
    vi.stubEnv("STAFF_WRITES_ENABLED", "false");
    const html = renderToStaticMarkup(await ProductEditPage(input()));
    expect(html).toContain("Writes are disabled");
    expect(html).toContain('disabled=""');
    expect(html).not.toContain('name="confirmed"');
    expect(html).not.toContain("Save public details");
  });

  it("fails closed for missing products, provider rejection and exceptions", async () => {
    mocks.single.mockResolvedValueOnce({ data: null, error: null });
    mocks.single.mockResolvedValueOnce({
      data: { name: "stale-sensitive-product" }, error: { message: "sensitive-provider-error" },
    });
    mocks.single.mockRejectedValueOnce(new Error("sensitive-provider-error"));
    for (let attempt = 0; attempt < 3; attempt++) {
      const html = renderToStaticMarkup(await ProductEditPage(input()));
      expect(html).toContain("Product unavailable or no longer accessible.");
      expect(html).not.toContain("<form");
      expect(html).not.toContain("sensitive-");
    }
  });
});