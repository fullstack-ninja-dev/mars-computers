import { expect, test, type Page } from "@playwright/test";

const widths = [320, 375, 390, 480, 768, 1024, 1280, 1920];
const routes = [
  "/", "/catalogue", "/products/demo-part-0001", "/dealer/login",
  "/dealer/account", "/catalogue?q=doesnotexist", "/products/nonexistent",
];

async function expectNoOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    offenders: Array.from(document.querySelectorAll("body *")).filter(element => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return style.display !== "none" && rect.width > 0 &&
        (rect.right > window.innerWidth + 1 || rect.left < -1) &&
        style.position !== "absolute";
    }).slice(0, 8).map(element => element.className),
  }));
  expect(dimensions.scrollWidth, JSON.stringify(dimensions)).toBeLessThanOrEqual(dimensions.width + 1);
}

async function expectPanelFits(page: Page, selector: string) {
  const panel = await page.locator(selector).boundingBox();
  expect(panel).not.toBeNull();
  expect(panel!.x).toBeGreaterThanOrEqual(0);
  expect(panel!.x + panel!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
}

for (const width of widths) {
  test(`pages fit viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator(".site-header")).toBeVisible();
      await expectNoOverflow(page);
      if (route === "/catalogue") {
        await expect(page.getByLabel("Search name or model")).toBeVisible();
        await expect(page.getByLabel("Category", { exact: true })).toBeVisible();
      }
    }
  });

  test(`navigation interaction and alignment at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const mobile = width <= 1100;
    const menu = page.getByRole("button", { name: "Open navigation" });
    if (mobile) {
      await expect(page.locator("#site-navigation")).toBeHidden();
      await menu.click();
    }
    const components = page.getByRole("button", { name: "PC COMPONENTS" });
    const peripherals = page.getByRole("button", { name: "PC PERIPHERALS" });
    await components.click();
    await expect(page.locator("#site-components-panel")).toBeVisible();
    await peripherals.click();
    await expect(page.locator("#site-components-panel")).toBeHidden();
    await expect(page.locator("#site-peripherals-panel")).toBeVisible();
    await expectPanelFits(page, "#site-peripherals-panel");
    await expectNoOverflow(page);

    if (!mobile) {
      const trigger = await peripherals.boundingBox();
      const panel = await page.locator("#site-peripherals-panel").boundingBox();
      expect(Math.abs(panel!.x - trigger!.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(panel!.y - (trigger!.y + trigger!.height))).toBeLessThanOrEqual(1);
    }
    await page.keyboard.press("Escape");
    await expect(page.locator("#site-peripherals-panel")).toBeHidden();
    await expect(mobile ? page.getByRole("button", { name: "Open navigation" }) : peripherals).toBeFocused();

    if (mobile) await menu.click();
    await components.click();
    await page.getByRole("button", { name: "Open search" }).click();
    await expect(page.locator("#site-components-panel")).toBeHidden();
    await expect(page.locator("#site-search-panel")).toBeVisible();
    await expectPanelFits(page, "#site-search-panel");
    await expectNoOverflow(page);
    await page.getByRole("heading", { level: 1 }).click();
    await expect(page.locator("#site-search-panel")).toBeHidden();

    if (mobile) await menu.click();
    await components.click();
    await page.locator("#site-components-panel").getByRole("link", { name: "Processors" }).click();
    await expect(page).toHaveURL(/category=Processors/);
    await expect(page.locator("#site-components-panel")).toBeHidden();
    if (mobile) await expect(page.locator("#site-navigation")).toBeHidden();
  });
}

test("sticky dropdown alignment after scroll and viewport change", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 700));
  const trigger = page.getByRole("button", { name: "PC COMPONENTS" });
  await trigger.click();
  const button = await trigger.boundingBox();
  const panel = await page.locator("#site-components-panel").boundingBox();
  expect(Math.abs(panel!.y - (button!.y + button!.height))).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#site-components-panel")).toBeHidden();
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeVisible();
});

test("keyboard search and collection controls", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("button", { name: "Open search" });
  await search.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#site-search-panel")).toBeVisible();
  await expect(page.getByLabel("Search the catalogue")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#site-search-panel").getByRole("button", { name: "Search", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
  await page.getByRole("button", { name: "Peripherals", exact: true }).click();
  await expect(page.locator(".reference-product-grid .product-card")).toHaveCount(8);
  await expect(page.getByRole("button", { name: "Peripherals", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("orientation and 200-percent-equivalent reflow", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 450 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("button", { name: "PC COMPONENTS" }).click();
  await expectNoOverflow(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoOverflow(page);
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 768, height: 512 });
  await page.goto("/products/demo-part-0001");
  await expectNoOverflow(page);
});

test("capture desktop and mobile review artefacts", async ({ page }, testInfo) => {
  for (const width of [390, 1920]) {
    await page.setViewportSize({ width, height: 951 });
    await page.goto("/");
    await page.screenshot({ path: testInfo.outputPath(`homepage-${width}.png`), fullPage: true });
  }
});