import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  access: vi.fn(), from: vi.fn(), update: vi.fn(), insert: vi.fn(), eq: vi.fn(), select: vi.fn(),
}));
vi.mock("@/lib/staff-access", () => ({ getStaffAccess: mocks.access }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));
import { createDraftProduct, updateProductDetails, updateProductStatus } from "./actions";

function input() {
  const data = new FormData();
  data.set("id", "30000000-0000-4000-8000-000000000001");
  data.set("updated_at", "2026-11-27T12:00:00+00:00");
  data.set("status", "published");
  data.set("availability", "limited_stock");
  data.set("confirmed", "yes");
  return data;
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("STAFF_WRITES_ENABLED", "true");
  const query = { update: mocks.update, insert: mocks.insert, eq: mocks.eq, select: mocks.select };
  mocks.from.mockReturnValue(query);
  mocks.update.mockReturnValue(query);
  mocks.insert.mockReturnValue(query);
  mocks.eq.mockReturnValue(query);
  mocks.select.mockResolvedValue({ data: [{ id: "product" }], error: null });
  mocks.access.mockResolvedValue({ client: { from: mocks.from }, role: "staff" });
});
afterEach(() => vi.unstubAllEnvs());

function detailsInput() {
  const data = input();
  data.set("name", " Demo product ");
  data.set("brand", "Demo brand");
  data.set("model", "Demo model");
  data.set("description", "Public description");
  data.set("specifications", JSON.stringify({ Capacity: "16 GB" }));
  return data;
}

function draftInput() {
  const data = detailsInput();
  data.set("slug", "demo-product");
  data.set("sku", "DEMO-1");
  data.set("category_id", "20000000-0000-4000-8000-000000000001");
  return data;
}

describe("draft product creation", () => {
  it("requires staff authorization and enabled writes", async () => {
    mocks.access.mockResolvedValueOnce(null);
    await expect(createDraftProduct(draftInput())).rejects.toThrow("REDIRECT:/dealer/login");
    vi.stubEnv("STAFF_WRITES_ENABLED", "false");
    await expect(createDraftProduct(draftInput())).rejects.toThrow("REDIRECT:/admin?error=disabled");
    expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("forces draft defaults and excludes private or caller-controlled publication fields", async () => {
    const data = draftInput();
    data.set("status", "published");
    data.set("availability", "in_stock");
    data.set("amount_paise", "12345");
    data.set("featured", "true");
    await expect(createDraftProduct(data)).rejects.toThrow("REDIRECT:/admin?message=created");
    expect(mocks.insert).toHaveBeenCalledWith({
      slug: "demo-product", sku: "DEMO-1", category_id: data.get("category_id"),
      name: "Demo product", brand: "Demo brand", model: "Demo model",
      description: "Public description", specifications: { Capacity: "16 GB" },
      status: "draft", availability: "enquire", featured: false,
    });
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("rejects invalid identifiers, specifications and missing confirmation", async () => {
    for (const [field, value] of [
      ["slug", "../bad"], ["slug", ""], ["sku", "=FORMULA()"],
      ["category_id", "bad"], ["specifications", "[]"], ["confirmed", "no"],
    ]) {
      const data = draftInput();
      data.set(field, value);
      await expect(createDraftProduct(data)).rejects.toThrow("REDIRECT:/admin?error=invalid");
    }
    expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("never claims creation after duplicate-key, provider or empty-result failures", async () => {
    mocks.select.mockResolvedValueOnce({ data: null, error: { code: "23505" } });
    mocks.select.mockRejectedValueOnce(new Error("Sensitive provider details"));
    mocks.select.mockResolvedValueOnce({ data: [], error: null });
    for (let attempt = 0; attempt < 3; attempt++) {
      await expect(createDraftProduct(draftInput())).rejects.toThrow("REDIRECT:/admin?error=failed");
    }
  });
});

describe("public product detail updates", () => {
  it("requires staff access and the writes gate", async () => {
    mocks.access.mockResolvedValueOnce(null);
    await expect(updateProductDetails(detailsInput())).rejects.toThrow("REDIRECT:/dealer/login");
    vi.stubEnv("STAFF_WRITES_ENABLED", "false");
    await expect(updateProductDetails(detailsInput())).rejects.toThrow("REDIRECT:/admin?error=disabled");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("updates only validated public fields and rejects stale edits", async () => {
    const data = detailsInput();
    data.set("amount_paise", "12345");
    data.set("approved", "true");
    await expect(updateProductDetails(data)).rejects.toThrow("REDIRECT:/admin?message=saved");
    expect(mocks.update).toHaveBeenCalledWith({
      name: "Demo product", brand: "Demo brand", model: "Demo model",
      description: "Public description", specifications: { Capacity: "16 GB" },
    });
    expect(mocks.eq).toHaveBeenCalledWith("updated_at", data.get("updated_at"));
    mocks.select.mockResolvedValueOnce({ data: [], error: null });
    await expect(updateProductDetails(detailsInput())).rejects.toThrow("REDIRECT:/admin?error=conflict");
  });
  it("rejects invalid public details and specification objects before querying", async () => {
    for (const [field, value] of [
      ["name", "   "], ["brand", "x".repeat(101)], ["description", "x".repeat(10001)],
      ["specifications", "not JSON"], ["specifications", "[]"],
      ["specifications", '{"Capacity":16}'], ["specifications", '{"__proto__":"bad"}'],
      ["specifications", JSON.stringify(Object.fromEntries(Array.from({ length: 51 }, (_, i) => [`Key${i}`, "value"])))],
      ["specifications", JSON.stringify({ Capacity: "x".repeat(1001) })],
      ["confirmed", "no"],
    ]) {
      const data = detailsInput();
      data.set(field, value);
      await expect(updateProductDetails(data)).rejects.toThrow("REDIRECT:/admin?error=invalid");
    }
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("does not reveal provider details on failure", async () => {
    mocks.select.mockRejectedValueOnce(new Error("Sensitive details"));
    await expect(updateProductDetails(detailsInput())).rejects.toThrow("REDIRECT:/admin?error=failed");
  });
});

describe("staff status updates", () => {
  it("rejects unauthorized callers before writes", async () => {
    mocks.access.mockResolvedValue(null);
    await expect(updateProductStatus(input())).rejects.toThrow("REDIRECT:/dealer/login");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("requires the separate writes gate", async () => {
    vi.stubEnv("STAFF_WRITES_ENABLED", "false");
    await expect(updateProductStatus(input())).rejects.toThrow("REDIRECT:/admin?error=disabled");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("rejects invalid fields and missing confirmation", async () => {
    for (const [field, value] of [
      ["id", "bad"], ["updated_at", "yesterday"], ["status", "deleted"],
      ["availability", "reserved"], ["confirmed", "no"],
    ]) {
      const data = input();
      data.set(field, value);
      await expect(updateProductStatus(data)).rejects.toThrow("REDIRECT:/admin?error=invalid");
    }
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("updates only allowed fields with an atomic timestamp predicate", async () => {
    const data = input();
    data.set("role", "owner");
    data.set("amount_paise", "1");
    await expect(updateProductStatus(data)).rejects.toThrow("REDIRECT:/admin?message=saved");
    expect(mocks.update).toHaveBeenCalledWith({ status: "published", availability: "limited_stock" });
    expect(mocks.eq).toHaveBeenCalledWith("id", data.get("id"));
    expect(mocks.eq).toHaveBeenCalledWith("updated_at", data.get("updated_at"));
  });
  it("reports zero affected rows as a conflict, not success", async () => {
    mocks.select.mockResolvedValue({ data: [], error: null });
    await expect(updateProductStatus(input())).rejects.toThrow("REDIRECT:/admin?error=conflict");
  });
  it("fails safely for provider rejection and exceptions", async () => {
    mocks.select.mockResolvedValueOnce({ data: null, error: { message: "Sensitive error" } });
    mocks.select.mockRejectedValueOnce(new Error("Sensitive exception"));
    for (let attempt = 0; attempt < 2; attempt++) {
      await expect(updateProductStatus(input())).rejects.toThrow("REDIRECT:/admin?error=failed");
    }
  });
});