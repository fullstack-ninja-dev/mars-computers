import { expect, test } from "@playwright/test";

test("disabled stock export denies access without a downloadable catalogue", async ({ request }) => {
  const response = await request.get("/admin/export");
  expect(response.status()).toBe(403);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(response.headers()["content-disposition"]).toBeUndefined();
  expect(await response.text()).toBe("Staff access required.");
});

for (const route of ["/admin", "/admin/audit", "/admin/import", "/admin/products/new", "/admin/products/30000000-0000-4000-8000-000000000001"]) {
  test(`disabled administration redirects without management data at ${route}`, async ({ page }) => {
  await page.goto(route);
  await expect(page).toHaveURL(/\/dealer\/login$/);
  await expect(page.getByRole("heading", { name: "Dealer access" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Staff catalogue" })).toHaveCount(0);
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
});
}

for (const route of [
  "/dealer/recovery",
  `/dealer/password?token_hash=${"a".repeat(64)}&type=invite`,
  `/dealer/password?token_hash=${"b".repeat(64)}&type=recovery`,
]) {
  test(`disabled authentication exposes no credential/token form at ${route.split("?")[0]} ${route.includes("invite") ? "invite" : "recovery"}`, async ({ page }) => {
    const response = await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Do not enter credentials in this preview.")).toBeVisible();
    await expect(page.locator('input[type="password"], input[name="email"], input[name="token_hash"]')).toHaveCount(0);
    expect(response?.headers()["cache-control"]).toContain("no-store");
    expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
    expect(response?.headers()["x-robots-tag"]).toContain("noindex");
  });
}