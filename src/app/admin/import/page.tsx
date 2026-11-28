import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffAccess } from "@/lib/staff-access";
import { StockPreview } from "./stock-preview";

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
      <p>Preview only: files stay in this browser. Nothing is uploaded, imported, or overwritten.</p>
      <p>Maximum 1 MB and 2,000 rows. Use exactly these headers: <code>sku,status,availability</code>.</p>
      <p>Publication values: draft, published, archived. Availability values: in_stock, limited_stock, out_of_stock, enquire.</p>
      <p className="muted">This checks file syntax and duplicate SKUs only. It does not confirm database matches, permissions, or concurrent changes. Price fields and formulas are not supported.</p>
      <p><a className="text-link" href="/admin/export">Download current stock/publication CSV</a> (maximum 2,000 products; no prices)</p>
      <StockPreview />
      <Link className="text-link" href="/admin">Back to staff catalogue</Link>
    </section>
  );
}