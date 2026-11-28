import { describe, expect, it } from "vitest";
import { productCreateInput, productEditInput } from "./product-edit";

const details = {
  id: "30000000-0000-4000-8000-000000000001",
  updated_at: "2026-11-27T12:00:00+00:00",
  name: " Demo product ",
  brand: "",
  model: "",
  description: "",
  specifications: "{}",
  confirmed: "yes",
};

const draft = {
  ...details,
  slug: "demo-product",
  sku: "DEMO-1",
  category_id: "20000000-0000-4000-8000-000000000001",
};

describe("public product validation", () => {
  it("trims public text and parses specifications", () => {
    const result = productEditInput.parse({
      ...details, specifications: '{"Capacity":"16 GB"}',
    });
    expect(result.name).toBe("Demo product");
    expect(result.specifications).toEqual({ Capacity: "16 GB" });
  });

  it("accepts the bounded specification limits", () => {
    const specifications = Object.fromEntries(
      Array.from({ length: 50 }, (_, index) => [`Key${index}`, "value"]),
    );
    expect(productEditInput.safeParse({
      ...details, specifications: JSON.stringify(specifications),
    }).success).toBe(true);
    expect(productEditInput.safeParse({
      ...details, specifications: JSON.stringify({ ["K".repeat(100)]: "v".repeat(1000) }),
    }).success).toBe(true);
  });

  it("rejects malformed, nested and dangerous specification fields", () => {
    for (const specifications of [
      "null", "[]", "true", '{"Capacity":null}', '{"Capacity":{"nested":"value"}}',
      '{"constructor":"value"}', '{"prototype":"value"}', '{"__proto__":"value"}',
      '{" ":"value"}', JSON.stringify({ ["K".repeat(101)]: "value" }),
      JSON.stringify({ Key: "v".repeat(1001) }),
      " ".repeat(20001),
    ]) {
      expect(productEditInput.safeParse({ ...details, specifications }).success).toBe(false);
    }
  });

  it("requires valid row identity, timestamp and explicit confirmation", () => {
    for (const overrides of [
      { id: "invalid" }, { updated_at: "yesterday" }, { confirmed: "on" },
      { name: " " }, { name: "x".repeat(201) }, { model: "x".repeat(101) },
    ]) {
      expect(productEditInput.safeParse({ ...details, ...overrides }).success).toBe(false);
    }
  });

  it("strips private fields and creation-only identifiers from edits", () => {
    const result = productEditInput.parse({
      ...details, amount_paise: 1, approved: true, role: "owner", sku: "OTHER",
    });
    expect(result).not.toHaveProperty("amount_paise");
    expect(result).not.toHaveProperty("approved");
    expect(result).not.toHaveProperty("role");
    expect(result).not.toHaveProperty("sku");
  });

  it("accepts supported creation identifiers", () => {
    const result = productCreateInput.parse(draft);
    expect(result.slug).toBe("demo-product");
    expect(result).not.toHaveProperty("id");
    expect(result).not.toHaveProperty("updated_at");
  });

  it("rejects invalid creation identifiers", () => {
    for (const overrides of [
      { slug: "" }, { slug: "Uppercase" }, { slug: "-leading" },
      { slug: "trailing-" }, { slug: "two--hyphens" }, { slug: "x".repeat(201) },
      { sku: "" }, { sku: "=FORMULA()" }, { sku: " SKU" },
      { sku: "x".repeat(101) }, { category_id: "invalid" },
    ]) {
      expect(productCreateInput.safeParse({ ...draft, ...overrides }).success).toBe(false);
    }
  });
});