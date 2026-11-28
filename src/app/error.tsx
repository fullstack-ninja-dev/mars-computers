"use client";

import Link from "next/link";

export default function CatalogueError({ reset }: { reset: () => void }) {
  return (
    <section className="section narrow">
      <div className="notice" role="alert">
        <h1 className="page-title">Catalogue temporarily unavailable</h1>
        <p>We could not load the catalogue. This does not mean products are out of stock.</p>
        <p className="muted">If you are configuring this preview, check the selected data source and apply the reviewed Supabase migrations. No demo stock is substituted in live mode.</p>
        <div className="actions">
          <button className="button" onClick={reset}>Try again</button>
          <Link className="text-link" href="/dealer/login">Dealer access information</Link>
        </div>
      </div>
    </section>
  );
}