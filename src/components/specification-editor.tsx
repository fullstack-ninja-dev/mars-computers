"use client";

import { useId, useState } from "react";
import { categories, type Category } from "@/lib/catalogue";
import {
  readSpecificationDraft,
  specificationFields,
  updateSpecificationDraft,
} from "@/lib/specification-fields";

export function SpecificationEditor({
  initialValue = "{}",
  disabled = false,
}: {
  initialValue?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [text, setText] = useState(initialValue);
  const [error, setError] = useState("");
  const [category, setCategory] = useState<Category>("Processors");
  const values = readSpecificationDraft(text);
  const fields = specificationFields[category];
  return (
    <fieldset disabled={disabled}>
      <legend>Public specifications</legend>
      <p>Choose a field template matching the product category. This does not change its category. Enter verified manufacturer information only; these fields do not validate compatibility.</p>
      <label htmlFor={`${id}-template`}>Field template</label>

      <select id={`${id}-template`} value={category} disabled={disabled}
        onChange={event => setCategory(event.target.value as Category)}>
        {categories.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
      {!values && <p role="status">Guided fields are unavailable until the advanced JSON contains up to 50 valid string specifications. Your existing text has been preserved.</p>}
      {values && fields.map((key, index) => {
        const full = !Object.hasOwn(values, key) && Object.keys(values).length >= 50;
        return (
          <div key={key}>
            <label htmlFor={`${id}-guided-${index}`}>{key}</label>
            <input id={`${id}-guided-${index}`} value={values[key] ?? ""}

              maxLength={1000} disabled={disabled || full}
              onChange={event => {
                const next = updateSpecificationDraft(text, key, event.target.value);
                if (next !== null) {
                  setText(next);
                  setError("");
                } else {
                  setError("This edit exceeds the specification limits. Existing values were preserved; shorten or remove an entry in advanced JSON before retrying.");
                }
              }} />
          </div>
        );
      })}
      {error && <p role="alert">{error}</p>}
      <p className="muted small">Blank untouched fields are not added. Existing and custom specifications remain in the JSON below. At 50 specifications, remove an entry in JSON before adding another.</p>
      <details open={!values || Boolean(error) ? true : undefined}>
        <summary>Advanced JSON / custom specifications</summary>
        <label htmlFor={`${id}-json`}>Specifications (JSON string values)</label>
        <textarea id={`${id}-json`} name="specifications" value={text}
          onChange={event => {
            setText(event.target.value);
            setError("");
          }}

          maxLength={20000} rows={12} required disabled={disabled} />
        <p>Up to 50 string values and 20,000 JSON characters total. Keys: 1–100 characters; values: up to 1,000 characters. All values are public when published. Remove a key here to delete it.</p>
      </details>
    </fieldset>
  );
}
