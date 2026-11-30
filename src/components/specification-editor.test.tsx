// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SpecificationEditor } from "./specification-editor";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

async function mount(initialValue = "{}", disabled = false) {
  await act(async () => root.render(
    <form><SpecificationEditor initialValue={initialValue} disabled={disabled} /></form>,
  ));
}
function control(label: string): HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement {
  const element = [...container.querySelectorAll("label")].find(item => item.textContent === label);
  if (!element) throw new Error(`Missing label: ${label}`);
  return document.getElementById(element.htmlFor) as ReturnType<typeof control>;
}
async function change(label: string, value: string) {
  const element = control(label);
  const prototype = Object.getPrototypeOf(element);
  await act(async () => {
    Object.getOwnPropertyDescriptor(prototype, "value")!.set!.call(element, value);
    element.dispatchEvent(new Event(element instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
  });
}
const payload = () => new FormData(container.querySelector("form")!).get("specifications") as string;

describe("specification editor interactions (isolated DOM, no backend)", () => {
  it("switches templates without modifying the submitted JSON or custom fields", async () => {
    const original = '{"Custom":"Keep","Socket":"Verified socket"}';
    await mount(original);
    await change("Field template", "Memory");
    expect(control("Capacity")).toBeDefined();
    expect(payload()).toBe(original);
    await change("Field template", "Processors");
    expect(control("Socket").value).toBe("Verified socket");
    expect(payload()).toBe(original);
  });

  it("writes guided fields to one JSON payload and preserves custom entries", async () => {
    await mount('{"Custom":"Keep"}');
    await change("Socket", "Verified socket");
    expect(JSON.parse(payload())).toEqual({ Custom: "Keep", Socket: "Verified socket" });
    expect(container.querySelectorAll('[name="specifications"]')).toHaveLength(1);
    expect(container.querySelector('[name="Socket"]')).toBeNull();
  });

  it("opens malformed JSON for repair and recovers guided controls without losing text", async () => {
    await mount("legacy invalid");
    expect(container.querySelector("details")!.open).toBe(true);
    expect(payload()).toBe("legacy invalid");
    await change("Specifications (JSON string values)", '{"Socket":"Repaired"}');
    expect(control("Socket").value).toBe("Repaired");
    expect(JSON.parse(payload())).toEqual({ Socket: "Repaired" });
  });

  it("rejects an oversized escaped edit, announces it and preserves the payload", async () => {
    const original = JSON.stringify(Object.fromEntries(Array.from({ length: 19 },
      (_, index) => [`Custom ${index}`, "x".repeat(1000)])));
    await mount(original);
    await change("Socket", String.fromCharCode(34).repeat(1000));
    expect(container.querySelector('[role="alert"]')!.textContent).toContain("preserved");
    expect(container.querySelector("details")!.open).toBe(true);
    expect(payload()).toBe(original);
    await change("Socket", "Short value");
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(JSON.parse(payload()).Socket).toBe("Short value");
  });

  it("prevents additions at 50 entries but permits existing guided fields", async () => {
    const entries = Object.fromEntries(Array.from({ length: 49 }, (_, index) => [`Custom ${index}`, "Keep"]));
    await mount(JSON.stringify({ ...entries, Socket: "Existing" }));
    expect(control("Cores").disabled).toBe(true);
    expect(control("Socket").disabled).toBe(false);
    await change("Socket", "Updated");
    expect(Object.keys(JSON.parse(payload()))).toHaveLength(50);
    expect(JSON.parse(payload()).Socket).toBe("Updated");
  });

  it("explicitly disables every control when writes are unavailable", async () => {
    await mount('{"Socket":"Keep"}', true);
    expect(container.querySelector("fieldset")!.disabled).toBe(true);
    for (const element of container.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")) {
      expect(element.disabled).toBe(true);
    }
    expect(control("Specifications (JSON string values)").value).toBe('{"Socket":"Keep"}');
  });

  it("preserves the named JSON field while explicitly disabled", async () => {
    await mount('{"Socket":"Keep"}', true);
    // Happy DOM serializes disabled textareas; native submission needs browser coverage.
    expect(control("Specifications (JSON string values)").disabled).toBe(true);
    expect(control("Specifications (JSON string values)").getAttribute("name")).toBe("specifications");
    expect(control("Specifications (JSON string values)").value).toBe('{"Socket":"Keep"}');
  });

  it("submits only the JSON field even when advanced details are collapsed", async () => {
    await mount('{"Custom":"Keep"}');
    await change("Socket", "Verified socket");
    expect(container.querySelector("details")!.open).toBe(false);
    const data = new FormData(container.querySelector("form")!);
    expect([...data.keys()]).toEqual(["specifications"]);
    expect(JSON.parse(data.get("specifications") as string)).toEqual({
      Custom: "Keep", Socket: "Verified socket",
    });
  });

  it("preserves edited JSON across read-only transitions", async () => {
    await mount('{"Custom":"Keep"}');
    await change("Socket", "Edited socket");
    const edited = payload();
    await mount('{"Custom":"Keep"}', true);
    expect(control("Specifications (JSON string values)").disabled).toBe(true);
    expect(control("Specifications (JSON string values)").value).toBe(edited);
    await mount('{"Custom":"Keep"}', false);
    expect(payload()).toBe(edited);
    expect(control("Socket").disabled).toBe(false);
    expect([...new FormData(container.querySelector("form")!).keys()]).toEqual(["specifications"]);
  });

  it("keeps labels unique when multiple editors are mounted", async () => {
    await act(async () => root.render(<><SpecificationEditor /><SpecificationEditor /></>));
    const ids = [...container.querySelectorAll("[id]")].map(element => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const label of container.querySelectorAll("label")) {
      expect(document.getElementById(label.htmlFor)).not.toBeNull();
    }
  });
});