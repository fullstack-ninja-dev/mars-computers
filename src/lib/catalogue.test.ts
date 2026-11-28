import { describe, expect, it } from "vitest";
import { demoProducts, PAGE_SIZE, searchCatalogue } from "./catalogue";
import { mapPublicProduct, normalizePage, normalizeSearch, publicProductColumns } from "./catalogue-data";

describe("demo catalogue", () => {
  it("contains 1,200 synthetic products without price fields", () => {
    expect(demoProducts).toHaveLength(1200);
    for (const product of demoProducts) {
      expect(product.isDemo).toBe(true);
      expect(product).not.toHaveProperty("price");
      expect(product).not.toHaveProperty("amount_paise");
    }
  });

  it("paginates and clamps invalid or excessive pages", () => {
    expect(searchCatalogue("", "", 2).products[0].slug).toBe("demo-part-0025");
    expect(searchCatalogue("", "", 1).products).toHaveLength(PAGE_SIZE);
    expect(searchCatalogue("", "", 999).page).toBe(50);
    for (const page of [NaN, Infinity, -1, 1.5, 0]) {
      expect(searchCatalogue("", "", page).page).toBe(1);
    }
  });

  it("filters peripherals and searches models case-insensitively", () => {
    const monitors = searchCatalogue("", "Monitors", 1);
    expect(monitors.total).toBe(100);
    expect(monitors.products.every((product) => product.category === "Monitors")).toBe(true);
    expect(searchCatalogue("mon-24-0009", "", 1).total).toBe(1);
    expect(searchCatalogue("doesnotexist", "", 1)).toMatchObject({ total: 0, page: 1, pages: 1 });
  });
});

describe("public database mapping", () => {
  const row = {
    slug: "real-part",
    name: "Published part",
    model: "MODEL",
    description: "Description",
    categories: { name: "Monitors" },
    specifications: { Size: "24 inches", unsupportedNestedValue: { private: true } },
    availability: "out_of_stock",
    amount_paise: 999999,
    price: 9999,
  };

  it("maps public fields and excludes prices and unsupported specification values", () => {
    const product = mapPublicProduct(row);
    expect(product).toMatchObject({ isDemo: false, availability: "Out of stock", category: "Monitors" });
    expect(product.specifications).toEqual({ Size: "24 inches" });
    expect(product).not.toHaveProperty("price");
    expect(product).not.toHaveProperty("amount_paise");
    expect(publicProductColumns).not.toMatch(/price|amount|\*/);
  });

  it("rejects malformed data rather than presenting it as stock", () => {
    expect(() => mapPublicProduct({ ...row, availability: "available" })).toThrow();
    expect(() => mapPublicProduct({ ...row, categories: null })).toThrow();
  });

  it("normalizes pages and bounds search input", () => {
    expect(normalizePage(Infinity)).toBe(1);
    expect(normalizePage(2)).toBe(2);
    expect(normalizeSearch("  keyboard  ")).toBe("keyboard");
    expect(normalizeSearch("x".repeat(200))).toHaveLength(120);
  });
});