import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { categories } from "./catalogue";
import { SpecificationEditor } from "../components/specification-editor";
import {
  readSpecificationDraft,
  specificationFields,
  updateSpecificationDraft,
} from "./specification-fields";

describe("guided public specifications", () => {
  it("provides bounded unique fields for all twelve categories", () => {
    expect(Object.keys(specificationFields)).toEqual([...categories]);
    for (const fields of Object.values(specificationFields)) {
      expect(fields.length).toBeGreaterThan(0);
      expect(new Set(fields).size).toBe(fields.length);
      for (const key of fields) expect(key.length).toBeLessThanOrEqual(100);
    }
  });

  it("preserves custom fields and changes only the requested specification", () => {
    const original = '{"Verification":"Synthetic only","Socket":"Old","Custom":"Keep me"}';
    const result = updateSpecificationDraft(original, "Socket", "New");
    expect(JSON.parse(result!)).toEqual({
      Verification: "Synthetic only", Socket: "New", Custom: "Keep me",
    });
    expect(original).toContain('"Socket":"Old"');
  });

  it.each(["broken", "[]", "null", '{"Cores":6}', '{"":""}',
    '{"__proto__":"bad"}', '{"constructor":"bad"}', '{"prototype":"bad"}'])(
    "does not rewrite invalid or unsafe legacy text: %s", text => {
      expect(readSpecificationDraft(text)).toBeNull();
      expect(updateSpecificationDraft(text, "Socket", "New")).toBeNull();
    },
  );

  it("rejects over-limit keys, values and unsafe updates", () => {
    expect(readSpecificationDraft(JSON.stringify({ ["x".repeat(101)]: "" }))).toBeNull();
    expect(readSpecificationDraft(JSON.stringify({ Socket: "x".repeat(1001) }))).toBeNull();
    for (const key of ["__proto__", "constructor", "prototype", "", "x".repeat(101)]) {
      expect(updateSpecificationDraft("{}", key, "test")).toBeNull();
    }
    expect(updateSpecificationDraft("{}", "Socket", "x".repeat(1001))).toBeNull();
  });

  it("allows edits at 50 fields but refuses additions without losing entries", () => {
    const text = JSON.stringify(Object.fromEntries(Array.from({ length: 50 },
      (_, index) => [`Field ${index}`, "Value"])));
    expect(updateSpecificationDraft(text, "Socket", "New")).toBeNull();
    expect(JSON.parse(updateSpecificationDraft(text, "Field 0", "Updated")!))
      .toHaveProperty("Field 0", "Updated");
    expect(readSpecificationDraft(text.slice(0, -1) + ',"Extra":"No"}')).toBeNull();
  });

  it("rejects oversized source and escaped updates without changing existing data", () => {
    const oversized = " ".repeat(20000) + "{}";
    expect(readSpecificationDraft(oversized)).toBeNull();
    expect(updateSpecificationDraft(oversized, "Socket", "New")).toBeNull();
    const original = JSON.stringify(Object.fromEntries(Array.from({ length: 19 },
      (_, index) => [`Field ${index}`, "x".repeat(1000)])));
    expect(readSpecificationDraft(original)).not.toBeNull();
    expect(updateSpecificationDraft(original, "Socket", String.fromCharCode(34).repeat(1000))).toBeNull();
    expect(JSON.parse(original)).not.toHaveProperty("Socket");
    expect(readSpecificationDraft(updateSpecificationDraft("{}", "Socket", "Verified")!))
      .toEqual({ Socket: "Verified" });
  });

  it("renders a single named payload, escaped custom data and no guessed defaults", () => {
    const html = renderToStaticMarkup(
      <SpecificationEditor initialValue={'{"Custom":"<script>unsafe</script>"}'} />,
    );
    expect(html.match(/name="specifications"/g)).toHaveLength(1);
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
    expect(html).toContain("do not validate compatibility");
    expect(html).toContain("Advanced JSON / custom specifications");
    expect(html).not.toContain('name="Socket"');
  });

  it("disables the complete editor and retains malformed original text", () => {
    const html = renderToStaticMarkup(<SpecificationEditor initialValue="legacy invalid" disabled />);
    expect(html).toContain('<fieldset disabled="">');
    expect(html).toContain("legacy invalid");
    expect(html).toContain("Guided fields are unavailable");
  });
});