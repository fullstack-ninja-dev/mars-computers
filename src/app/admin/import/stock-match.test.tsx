// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StockMatchResult } from "@/lib/stock-csv-match";

const mocks = vi.hoisted(() => ({ check: vi.fn() }));
vi.mock("./actions", () => ({ checkStockCsv: mocks.check }));
import { StockMatch } from "./stock-match";

let container: HTMLDivElement;
let root: Root;
const csv = "sku,status,availability\nONE,published,in_stock";
const ready: StockMatchResult = {
  state: "ready", message: "Read-only comparison complete. No records changed.",
  errors: [], summary: { total: 1, changed: 1, unchanged: 0, missing: 0 },
  rows: [{
    line: 2, sku: "ONE", outcome: "changed",
    current: "draft / enquire", proposed: "published / in_stock",
  }],
};

beforeEach(async () => {
  vi.resetAllMocks();
  mocks.check.mockResolvedValue(ready);
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<StockMatch />));
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

const textarea = () => container.querySelector("textarea")!;
const checkbox = () => container.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
const form = () => container.querySelector("form")!;
async function enter(value = csv) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(textarea(), value);
    textarea().dispatchEvent(new Event("input", { bubbles: true }));
  });
}
async function confirm() {
  await act(async () => checkbox().click());
}
async function submit() {
  await act(async () => {
    form().dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
}

describe("read-only CSV comparison form (isolated DOM, mocked server)", () => {
  it("requires CSV and confirmation and never submits on input changes alone", async () => {
    expect(textarea().required).toBe(true);
    expect(checkbox().required).toBe(true);
    expect(checkbox().checked).toBe(false);
    expect(form().checkValidity()).toBe(false);
    await enter();
    expect(form().checkValidity()).toBe(false);
    await confirm();
    expect(form().checkValidity()).toBe(true);
    expect(mocks.check).not.toHaveBeenCalled();
    expect(container.textContent).toContain("sends the pasted CSV to the server");
  });

  it("submits the exact CSV once and preserves inputs after a successful comparison", async () => {
    await enter();
    await confirm();
    await submit();
    expect(mocks.check).toHaveBeenCalledTimes(1);
    const submitted = mocks.check.mock.calls[0][1] as FormData;
    expect(submitted.get("source")).toBe(csv);
    expect(submitted.get("confirmed")).toBe("yes");
    expect([...submitted.keys()].sort()).toEqual(["confirmed", "source"]);
    expect(textarea().value).toBe(csv);
    expect(checkbox().checked).toBe(true);
    expect(container.textContent).toContain("1 proposed changes");
    expect(container.textContent).toContain("Current: draft / enquire");
  });

  it("hides stale summaries when CSV changes and displays only the next check result", async () => {
    await enter();
    await confirm();
    await submit();
    await enter(csv.replace("ONE", "TWO"));
    expect(container.textContent).not.toContain("1 proposed changes");
    expect(container.textContent).not.toContain("Current: draft / enquire");
    expect(container.textContent).toContain("Run the check again");
    expect(mocks.check).toHaveBeenCalledTimes(1);
    mocks.check.mockResolvedValueOnce({
      ...ready, summary: { total: 1, changed: 0, unchanged: 0, missing: 1 },
      rows: [{ ...ready.rows[0], sku: "TWO", outcome: "missing", current: "No exact SKU match" }],
    });
    await submit();
    expect(container.textContent).toContain("1 missing exact SKU matches");
    expect(container.textContent).toContain("No exact SKU match");
  });

  it("hides previous results when confirmation is withdrawn", async () => {
    await enter();
    await confirm();
    await submit();
    await confirm();
    expect(checkbox().checked).toBe(false);
    expect(container.textContent).not.toContain("1 proposed changes");
    expect(form().checkValidity()).toBe(false);
  });

  it("disables all controls and hides previous results while the request is pending", async () => {
    await enter();
    await confirm();
    let resolve!: (result: StockMatchResult) => void;
    mocks.check.mockReturnValueOnce(new Promise<StockMatchResult>(done => { resolve = done; }));
    await submit();
    expect(form().getAttribute("aria-busy")).toBe("true");
    expect(textarea().disabled).toBe(true);
    expect(checkbox().disabled).toBe(true);
    expect(container.querySelector("button")!.disabled).toBe(true);
    expect(container.textContent).toContain("Checking; any previous result is out of date");
    await act(async () => resolve(ready));
    expect(textarea().disabled).toBe(false);
    expect(form().getAttribute("aria-busy")).toBe("false");
    expect(container.textContent).toContain("1 proposed changes");
  });

  it("preserves invalid input for correction and escapes returned errors", async () => {
    mocks.check.mockResolvedValueOnce({
      state: "error", message: "Correct every CSV error before matching.",
      errors: ["<script>not markup</script>"], rows: [],
    });
    await enter("invalid CSV");
    await confirm();
    await submit();
    expect(textarea().value).toBe("invalid CSV");
    expect(container.textContent).toContain("<script>not markup</script>");
    expect(container.querySelector("script")).toBeNull();
    expect(container.textContent).not.toContain("First 25 comparison rows");
    await enter();
    expect(container.textContent).not.toContain("not markup");
    await submit();
    expect(container.textContent).toContain("1 proposed changes");
  });

  it("handles interrupted requests without disclosing diagnostics and supports retry", async () => {
    mocks.check.mockRejectedValueOnce(new Error("sensitive-provider-token"));
    await enter();
    await confirm();
    await submit();
    expect(container.textContent).toContain("Your CSV is preserved; retry the check");
    expect(container.textContent).not.toContain("sensitive-provider-token");
    expect(textarea().value).toBe(csv);
    await submit();
    expect(mocks.check).toHaveBeenCalledTimes(2);
    expect(container.textContent).toContain("1 proposed changes");
  });
});