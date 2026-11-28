import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/", "/catalogue", "/products/demo-part-0001", "/dealer/login",
  "/catalogue?q=doesnotexist", "/products/nonexistent",
];

for (const width of [390, 1280]) {
  test(`automated WCAG scan at ${width}px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator(".site-header")).toBeVisible();
      if (route === "/products/demo-part-0001") {
        await expect(page.locator(".spec-table")).toBeVisible();
      }
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(results.violations, `${route}: ${JSON.stringify(results.violations.map(item => ({
        id: item.id, impact: item.impact,
        nodes: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary })),
      })))}`).toEqual([]);
    }
    await page.goto("/");
    if (width < 1100) {
      await page.getByRole("button", { name: "Open navigation" }).click();
    }
    await page.getByRole("button", { name: "PC COMPONENTS" }).click();
    const openMenu = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(openMenu.violations).toEqual([]);
    await page.getByRole("button", { name: "Open search" }).click();
    const search = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(search.violations).toEqual([]);
  });
}

test("touch-emulated mobile menu and search", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true,
    baseURL: "http://127.0.0.1:3100",
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await page.getByRole("button", { name: "Open navigation" }).tap();
    await page.getByRole("button", { name: "PC COMPONENTS" }).tap();
    await expect(page.locator("#site-components-panel")).toBeVisible();
    await page.getByRole("button", { name: "PC PERIPHERALS" }).tap();
    await expect(page.locator("#site-components-panel")).toBeHidden();
    await page.locator("#site-peripherals-panel").getByRole("link", { name: "Monitors" }).tap();
    await expect(page).toHaveURL(/category=Monitors/);
    await expect(page.locator("#site-navigation")).toBeHidden();
    await page.getByRole("button", { name: "Open search" }).tap();
    await page.getByLabel("Search the catalogue").fill("Vista");
    await page.locator("#site-search-panel").getByRole("button", { name: "Search", exact: true }).tap();
    await expect(page).toHaveURL(/q=Vista/);
    await expect(page.locator("#site-search-panel")).toBeHidden();
  } finally {
    await context.close();
  }
});