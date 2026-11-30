"use client";

import { useState } from "react";
import { previewStockCsv, type StockCsvPreview } from "@/lib/stock-csv";

export function StockPreview() {
  const [preview, setPreview] = useState<StockCsvPreview | null>(null);
  const [reading, setReading] = useState(false);
  return (
    <div className="notice auth-form">
      <form aria-busy={reading} onSubmit={async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const file = form.querySelector<HTMLInputElement>('input[type="file"]')?.files?.[0];
        setPreview(null);
        if (!file || !file.size) {
          setPreview({ rows: [], errors: ["Choose a non-empty CSV file."] });
          return;
        }
        if (file.size > 1_000_000) {
          setPreview({ rows: [], errors: ["CSV exceeds the 1 MB preview limit."] });
          return;
        }
        setReading(true);
        try {
          setPreview(previewStockCsv(await file.text()));
        } catch {
          setPreview({ rows: [], errors: ["The file could not be read."] });
        } finally {
          setReading(false);
        }
      }}>
        <label htmlFor="stock-csv">Stock/publication CSV</label>
        <input id="stock-csv" name="csv" type="file" accept=".csv,text/csv" required disabled={reading} onChange={() => setPreview(null)} />
        <button className="button" type="submit" disabled={reading}>{reading ? "Reading file…" : "Preview locally"}</button>
      </form>
      {preview && <div>
        <p role="status">{preview.rows.length} syntactically valid rows; {preview.errors.length} errors. No records changed.</p>
        {preview.errors.length > 0 && <div role="alert">
          <h2>File needs correction</h2>
          <ul>{preview.errors.slice(0, 100).map((error, index) => <li key={index}>{error}</li>)}</ul>
          {preview.errors.length > 100 && <p>Only the first 100 errors are displayed.</p>}
        </div>}
        {preview.rows.length > 0 && <>
          <h2>First 25 valid rows</h2>
          <ul>{preview.rows.slice(0, 25).map(row => <li key={row.line}>
            Line {row.line}: <strong>{row.sku}</strong> — {row.status} / {row.availability}
          </li>)}</ul>
        </>}
      </div>}
    </div>
  );
}