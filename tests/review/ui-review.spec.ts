import { expect, test, type Page, type TestInfo } from "@playwright/test";

const viewports = [
  { width: 390, height: 844 },
  { width: 1920, height: 951 },
];
const routes = [
  { name: "homepage", path: "/" },
  { name: "catalogue", path: "/catalogue" },
  { name: "processors", path: "/catalogue?category=Processors" },
  { name: "product", path: "/products/demo-part-0001" },
  { name: "empty-search", path: "/catalogue?q=doesnotexist" },
  { name: "missing-product", path: "/products/nonexistent" },
  { name: "disabled-login", path: "/dealer/login" },
  { name: "about", path: "/about" },
  { name: "visit", path: "/visit" },
  { name: "contact", path: "/contact" },
  { name: "privacy", path: "/privacy" },
];

async function capture(page: Page, testInfo: TestInfo, name: string) {
  // Scroll through the page so lazy-loaded representative photos are captured.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y);
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;
    await Promise.all(Array.from(document.images).map(image =>
      image.decode().catch(() => undefined),
    ));
  });
  await testInfo.attach(name, {
    body: await page.screenshot({ fullPage: true, animations: "disabled" }),
    contentType: "image/png",
  });
}

for (const viewport of viewports) {
  test.describe(`${viewport.width}px review evidence`, () => {
    test.use({ viewport });

    for (const route of routes) {
      test(route.name, async ({ page }, testInfo) => {
        await page.goto(route.path);
        await expect(page.locator(".site-header")).toBeVisible();
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await capture(page, testInfo, `${route.name}-${viewport.width}`);
      });
    }

    test("open components navigation", async ({ page }, testInfo) => {
      await page.goto("/");
      if (viewport.width <= 1100) {
        await page.getByRole("button", { name: "Open navigation" }).click();
      }
      await page.getByRole("button", { name: "PC COMPONENTS" }).click();
      await expect(page.locator("#site-components-panel")).toBeVisible();
      await capture(page, testInfo, `components-${viewport.width}`);
    });

    test("open search", async ({ page }, testInfo) => {
      await page.goto("/");
      await page.getByRole("button", { name: "Open search" }).click();
      await expect(page.getByLabel("Search the catalogue")).toBeFocused();
      await capture(page, testInfo, `search-${viewport.width}`);
    });
  });
}