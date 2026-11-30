"use client";

import { startTransition, useActionState, useState } from "react";
import { initialStockMatch } from "@/lib/stock-csv-match";
import { checkStockCsv } from "./actions";

export function StockMatch() {
  const [source, setSource] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [result, action, pending] = useActionState(
    async (previous: typeof initialStockMatch, formData: FormData) => {
      try {
        return await checkStockCsv(previous, formData);
      } catch {
        return {
          state: "error" as const,
          message: "The comparison could not be completed. Your CSV is preserved; retry the check.",
          errors: [], rows: [],
        };
      }
    },
    initialStockMatch,
  );
  const [dirty, setDirty] = useState(false);
  return (
    <section className="notice auth-form" aria-labelledby="stock-match-heading">
      <h2 id="stock-match-heading">Optional read-only database comparison</h2>
      <p>Unlike local file preview, this check sends the pasted CSV to the server.
        Only SKU, publication and availability are supported. Never include private prices or personal data.</p>
      <p>Matching is case-sensitive and limited to 2,000 CSV rows and 2,000 catalogue products.
        Results are a working reference, not a locked snapshot. No import or bulk write is performed.</p>
      <form onChange={() => setDirty(true)} onSubmit={event => {
        event.preventDefault();
        if (pending || !event.currentTarget.reportValidity()) return;
        const data = new FormData(event.currentTarget);
        setDirty(false);
        startTransition(() => action(data));
      }} aria-busy={pending}>
        <label htmlFor="stock-match-source">CSV text for database comparison</label>
        <textarea id="stock-match-source" name="source" maxLength={1_000_000}
          rows={8} required disabled={pending} aria-describedby="stock-match-format"
          value={source} onChange={event => setSource(event.target.value)} />
        <p id="stock-match-format">Use exactly: sku,status,availability. Maximum 1,000,000 UTF-8 bytes.</p>
        <label><input type="checkbox" name="confirmed" value="yes" required disabled={pending}
          checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
          I confirm this CSV may be sent for a read-only database comparison.</label>
        <button className="button" type="submit" disabled={pending}>
          {pending ? "Checking catalogue..." : "Check database matches (no writes)"}
        </button>
      </form>
      <div aria-live="polite" aria-atomic="true">
        {pending ? <p>Checking; any previous result is out of date.</p>
          : dirty ? <p>CSV or confirmation changed. Run the check again for current results.</p>
            : result.message && <p>{result.message}</p>}
      </div>
      {!pending && !dirty && result.state === "error" && result.errors.length > 0 && (
        <ul>{result.errors.map((error, index) => <li key={index}>{error}</li>)}</ul>
      )}
      {!pending && !dirty && result.summary && <>
        <p>{result.summary.total} submitted rows: {result.summary.changed} proposed changes,
          {" "}{result.summary.unchanged} unchanged, {result.summary.missing} missing exact SKU matches.
          Missing rows must be corrected; they are not new-product requests.</p>
        <h3>First 25 comparison rows</h3>
        <ul>{result.rows.map(row => <li key={row.line}>
          Line {row.line}: <strong>{row.sku}</strong> — {row.outcome}.
          Current: {row.current}. Proposed: {row.proposed}.
        </li>)}</ul>
      </>}
    </section>
  );
}