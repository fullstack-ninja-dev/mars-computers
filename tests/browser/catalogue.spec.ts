import { expect, test } from "@playwright/test";
import { categories } from "../../src/lib/catalogue";

test("homepage exposes every category with catalogue-consistent links", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Browse by Category", exact: true });
  await expect(section.getByRole("link")).toHaveCount(categories.length);
  for (const category of categories) {
    const link = section.getByRole("link", { name: category, exact: true });
    await expect(link).toBeVisible();
    expect(new URL(await link.getAttribute("href") ?? "", page.url()).searchParams.get("category")).toBe(category);
    const bounds = await link.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }
  await section.getByRole("link", { name: "Headsets", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Headsets", exact: true })).toBeVisible();
  await expect(page.locator(".catalogue-results .product-copy .eyebrow")).toHaveText(Array(24).fill("Headsets"));
});

test("mobile category selector preserves search and allows reset", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/catalogue?q=Orbit");
  await page.getByLabel("Category", { exact: true }).selectOption("Headsets");
  await page.locator(".filters").getByRole("button", { name: "Search", exact: true }).click();
  expect(new URL(page.url()).searchParams.get("q")).toBe("Orbit");
  expect(new URL(page.url()).searchParams.get("category")).toBe("Headsets");
  await expect(page.getByRole("heading", { name: "No matching parts" })).toBeVisible();
  await page.getByRole("link", { name: "Reset filters", exact: true }).click();
  await expect(page.locator(".catalogue-results .product-card")).toHaveCount(24);
});

test("keyboard focus is distinct on light tiles and dark promotions", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const banner = page.locator(".banner-link");
  await banner.focus();
  await expect(banner).toBeFocused();
  await expect(banner).toHaveCSS("outline-color", "rgb(255, 255, 255)");
  await expect(banner).toHaveCSS("outline-width", "3px");
  const category = page.locator(".reference-category-grid > a").first();
  await category.focus();
  await expect(category).toBeFocused();
  await expect(category).toHaveCSS("outline-color", "rgb(0, 102, 204)");
  await expect(category).toHaveCSS("outline-width", "3px");
});

test("filtered pagination preserves search and category", async ({ page }) => {
  await page.goto("/catalogue?q=Orbit&category=Processors");
  const cards = page.locator(".catalogue-results .product-card");
  await expect(cards).toHaveCount(24);
  const firstProduct = await cards.first().getByRole("heading").innerText();
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page).toHaveURL(url => url.searchParams.get("page") === "2");
  const url = new URL(page.url());
  expect(url.searchParams.get("q")).toBe("Orbit");
  expect(url.searchParams.get("category")).toBe("Processors");
  expect(url.searchParams.get("page")).toBe("2");
  await expect(cards).toHaveCount(24);
  await expect(cards.first().getByRole("heading")).not.toHaveText(firstProduct);
  await page.getByRole("link", { name: "Previous", exact: true }).click();
  await expect(cards.first().getByRole("heading")).toHaveText(firstProduct);
});

test("category navigation preserves search and empty results can reset", async ({ page }) => {
  await page.goto("/catalogue?q=Orbit");
  await page.locator(".catalogue-sidebar").getByRole("link", { name: "Monitors", exact: true }).click();
  expect(new URL(page.url()).searchParams.get("q")).toBe("Orbit");
  await expect(page.getByRole("heading", { name: "No matching parts" })).toBeVisible();
  await expect(page.locator(".product-card")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Next", exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Reset filters", exact: true }).click();
  await expect(page.locator(".catalogue-results .product-card")).toHaveCount(24);
});

test("malformed page parameters normalize and large pages clamp", async ({ page }) => {
  for (const value of ["-1", "NaN", "1.5", "Infinity"]) {
    await page.goto(`/catalogue?page=${value}`);
    await expect(page.locator(".pagination")).toContainText("Page 1 / 50");
    await expect(page.locator(".catalogue-results .product-card")).toHaveCount(24);
  }
  await page.goto("/catalogue?page=9999");
  await expect(page.locator(".pagination")).toContainText("Page 50 / 50");
  await expect(page.getByRole("link", { name: "Next", exact: true })).toHaveCount(0);
});

test("disabled authentication exposes no credential form or account data", async ({ page }) => {
  await page.goto("/dealer/account");
  await expect(page).toHaveURL(/\/dealer\/login$/);
  await expect(page.getByRole("heading", { name: "Login is not enabled yet" })).toBeVisible();
  await expect(page.locator('input[type="password"], input[type="email"]')).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toHaveCount(0);
  await expect(page.getByText("Signed in as", { exact: false })).toHaveCount(0);
});

test("demo product shows price placeholder and inert enquiry actions", async ({ page }) => {
  await page.goto("/products/demo-part-0001");
  await expect(page.locator(".product-detail .price-notice")).toHaveText("Contact for price");
  await expect(page.getByRole("button", { name: "WhatsApp · coming soon" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Call store · coming soon" })).toBeDisabled();
  await expect(page.locator('a[href^="tel:"], a[href*="wa.me"]')).toHaveCount(0);
  await expect(page.locator(".spec-table")).toContainText("Synthetic specifications");
  await expect(page.locator(".related-products .product-card")).toHaveCount(4);
  await expect(page.locator(".related-products .product-copy .eyebrow")).toHaveText([
    "Processors", "Processors", "Processors", "Processors",
  ]);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});