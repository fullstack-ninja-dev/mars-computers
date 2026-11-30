import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { route: "/about", heading: "About Mars Computers", disclosure: "Verified business identity" },
  { route: "/visit", heading: "Visit the store", disclosure: "Do not use this development preview to plan a journey." },
  { route: "/contact", heading: "Contact information", disclosure: "No enquiry form is active." },
  { route: "/privacy", heading: "Draft privacy notice", disclosure: "not an approved production privacy policy" },
];

for (const width of [390, 1280]) {
  for (const info of pages) {
    test(`${info.route} disclosures, accessibility and bounds at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(info.route);
      await expect(page.getByRole("heading", { name: info.heading, exact: true, level: 1 })).toBeVisible();
      await expect(page.locator("main")).toContainText(info.disclosure);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await expect(page.locator('main a[href^="tel:"], main a[href^="mailto:"], main a[href*="wa.me"], main iframe, main form')).toHaveCount(0);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test("footer exposes all information pages", async ({ page }) => {
  await page.goto("/");
  for (const info of pages) {
    const link = page.locator("footer").getByRole("link", { name: info.heading, exact: true });
    await expect(link).toHaveAttribute("href", info.route);
    await link.click();
    await expect(page.getByRole("heading", { name: info.heading, level: 1, exact: true })).toBeVisible();
  }
});