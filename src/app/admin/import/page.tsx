import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffAccess } from "@/lib/staff-access";
import { StockPreview } from "./stock-preview";
import { StockMatch } from "./stock-match";

export const metadata: Metadata = {
  title: "Stock CSV preview",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function ImportPage() {
  if (!await getStaffAccess()) redirect("/dealer/login");
  return (
    <section className="section narrow">
      <h1 className="page-title">Stock CSV preview</h1>
      <p>Local file preview keeps selected files in this browser. The separate optional database comparison sends pasted CSV to the server only after confirmation. Neither operation writes records.</p>
      <p>Maximum 1 MB and 2,000 rows. Use exactly these headers: <code>sku,status,availability</code>.</p>
      <p>Publication values: draft, published, archived. Availability values: in_stock, limited_stock, out_of_stock, enquire.</p>
      <p className="muted">Local preview checks file syntax and duplicate SKUs only. Use the optional read-only database comparison for exact SKU matching and proposed changes. Neither check locks records or authorizes imports. Price fields and formulas are not supported.</p>
      <p><a className="text-link" href="/admin/export">Download current stock/publication CSV</a> (maximum 2,000 products; no prices)</p>
      <StockPreview />
      <StockMatch />
      <Link className="text-link" href="/admin">Back to staff catalogue</Link>
    </section>
  );
}