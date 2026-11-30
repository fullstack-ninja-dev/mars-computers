import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, type Page } from "@playwright/test";
import { SpecificationEditor } from "../../src/components/specification-editor";

const original = '{"Custom":"Keep","Socket":"Synthetic socket"}';

// Actual component markup, without React hydration, authentication, or backend access.
// These checks validate native browser form behavior, not enabled staff workflows.
async function mount(page: Page, disabled = false) {
  const html = renderToStaticMarkup(createElement("form", null,
    createElement(SpecificationEditor, { initialValue: original, disabled })));
  await page.setContent(html);
}
async function entries(page: Page) {
  return page.locator("form").evaluate(form =>
    [...new FormData(form as HTMLFormElement).entries()]);
}

test("native specification form submits only JSON with advanced details collapsed", async ({ page }) => {
  await mount(page);
  await expect(page.locator("details")).not.toHaveAttribute("open");
  await expect(page.getByLabel("Specifications (JSON string values)")).toBeHidden();
  expect(await entries(page)).toEqual([["specifications", original]]);
});

test("native specification form omits disabled specifications and preserves content", async ({ page }) => {
  await mount(page, true);
  await expect(page.locator("fieldset")).toHaveJSProperty("disabled", true);
  await expect(page.getByLabel("Specifications (JSON string values)")).toBeDisabled();
  expect(await entries(page)).toEqual([]);
  await expect(page.getByLabel("Specifications (JSON string values)")).toHaveValue(original);
});

test("native specification controls preserve edited JSON across disabling and re-enabling", async ({ page }) => {
  await mount(page);
  await page.getByText("Advanced JSON / custom specifications", { exact: true }).click();
  const json = page.getByLabel("Specifications (JSON string values)");
  const edited = '{"Custom":"Keep","Socket":"Edited synthetic socket"}';
  await json.fill(edited);
  await page.locator("fieldset").evaluate(fieldset => {
    (fieldset as HTMLFieldSetElement).disabled = true;
  });
  expect(await entries(page)).toEqual([]);
  await expect(json).toHaveValue(edited);
  await page.locator("fieldset").evaluate(fieldset => {
    (fieldset as HTMLFieldSetElement).disabled = false;
  });
  expect(await entries(page)).toEqual([["specifications", edited]]);
});