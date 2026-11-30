// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StockPreview } from "./stock-preview";

let container: HTMLDivElement;
let root: Root;
const csv = "sku,status,availability\nONE,published,in_stock";
const input = () => container.querySelector<HTMLInputElement>('input[type="file"]')!;
async function select(file?: File) {
  Object.defineProperty(input(), "files", { configurable: true, value: file ? [file] : [] });
  await act(async () => { input().dispatchEvent(new Event("change", { bubbles: true })); });
}
async function submit() {
  await act(async () => {
    container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
}
beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<StockPreview />));
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});
describe("local CSV preview (isolated DOM)", () => {
  it("rejects missing and empty files", async () => {
    await submit();
    expect(container.textContent).toContain("Choose a non-empty CSV file.");
    await select(new File([], "empty.csv"));
    await submit();
    expect(container.textContent).toContain("Choose a non-empty CSV file.");
  });
  it("rejects oversized files before reading", async () => {
    const file = new File(["x".repeat(1_000_001)], "large.csv");
    const read = vi.spyOn(file, "text");
    await select(file);
    await submit();
    expect(container.textContent).toContain("CSV exceeds the 1 MB preview limit.");
    expect(read).not.toHaveBeenCalled();
  });
  it("clears stale results on replacement and cancellation", async () => {
    await select(new File([csv], "stock.csv"));
    await submit();
    expect(container.textContent).toContain("1 syntactically valid rows; 0 errors");
    await select(new File([csv.replace("ONE", "TWO")], "next.csv"));
    expect(container.querySelector('[role="status"]')).toBeNull();
    await submit();
    expect(container.textContent).toContain("TWO");
    await select();
    expect(container.querySelector('[role="status"]')).toBeNull();
  });
  it("disables controls and announces busy state during reading", async () => {
    const file = new File([csv], "stock.csv");
    let resolve!: (text: string) => void;
    vi.spyOn(file, "text").mockReturnValue(new Promise<string>(done => { resolve = done; }));
    await select(file);
    await submit();
    expect(container.querySelector("form")!.getAttribute("aria-busy")).toBe("true");
    expect(input().disabled).toBe(true);
    expect(container.querySelector("button")!.disabled).toBe(true);
    await act(async () => resolve(csv));
    expect(input().disabled).toBe(false);
    expect(container.querySelector("form")!.getAttribute("aria-busy")).toBe("false");
  });
  it("hides read diagnostics and supports retry", async () => {
    const file = new File([csv], "stock.csv");
    vi.spyOn(file, "text").mockRejectedValueOnce(new Error("private-diagnostic")).mockResolvedValueOnce(csv);
    await select(file);
    await submit();
    expect(container.textContent).toContain("The file could not be read.");
    expect(container.textContent).not.toContain("private-diagnostic");
    await submit();
    expect(container.textContent).toContain("1 syntactically valid rows; 0 errors");
  });
  it("limits row display to 25 and rejects markup-like SKUs", async () => {
    const rows = Array.from({ length: 30 }, (_, i) => `${i ? `SKU-${i}` : "<img src=x>"},published,in_stock`);
    await select(new File([`sku,status,availability\n${rows.join("\n")}`], "stock.csv"));
    await submit();
    expect(container.textContent).toContain("29 syntactically valid rows; 1 errors");
    expect(container.querySelectorAll("li")).toHaveLength(26);
    expect(container.textContent).toContain("invalid SKU");
    expect(container.textContent).not.toContain("SKU-26");
    expect(container.querySelector("img")).toBeNull();
  });
  it("limits error display to 100 while reporting the total", async () => {
    const rows = Array.from({ length: 110 }, (_, i) => `SKU-${i},invalid,in_stock`);
    await select(new File([`sku,status,availability\n${rows.join("\n")}`], "stock.csv"));
    await submit();
    expect(container.textContent).toContain("110 errors");
    expect(container.querySelectorAll('[role="alert"] li')).toHaveLength(100);
    expect(container.textContent).toContain("Only the first 100 errors are displayed.");
  });
});
