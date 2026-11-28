import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffAccess } from "@/lib/staff-access";
import { updateProductStatus } from "./actions";

export const metadata: Metadata = {
  title: "Staff catalogue",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; error?: string; message?: string }>;
}) {
  const access = await getStaffAccess();
  if (!access) redirect("/dealer/login");
  const params = await searchParams;
  const writesEnabled = process.env.STAFF_WRITES_ENABLED === "true";
  const requested = typeof params.page === "string" && /^\d{1,5}$/.test(params.page)
    ? Number(params.page) : 1;
  const page = Math.max(1, Math.min(10000, requested));
  const pageSize = 25;
  let rows: Array<{ id: string; sku: string; name: string; status: string; availability: string; updated_at: string }> = [];
  let failed = false;
  try {
    const result = await access.client.from("products")
      .select("id,sku,name,status,availability,updated_at")
      .order("name").order("id")
      .range((page - 1) * pageSize, page * pageSize);
    failed = Boolean(result.error);
    rows = failed ? [] : result.data ?? [];
  } catch {
    failed = true;
  }
  const hasNext = rows.length > pageSize;
  return (
    <section className="section narrow">
      <p className="eyebrow accent">PROTECTED STAFF AREA</p>
      <h1 className="page-title">Staff catalogue</h1>
      <p>Current permission: {access.role}. Account status is verified on every request.</p>
      <div className="notice">
        <p>Draft creation, public-detail editing, and stock/publication changes are separately gated pending audit-migration and security verification. Price management, dealer provisioning, uploads, and import writes remain pending.</p>
      </div>
      {params.message === "saved" && <p role="status">Product changes saved.</p>}
      {params.message === "created" && <p role="status">Draft product created. Review it before publication.</p>}
      <p><Link className="text-link" href="/admin/products/new">Create draft product</Link></p>
      {params.error && <p className="auth-error" role="alert">{params.error === "conflict" ? "The product changed or is no longer editable. Reload and review before retrying." : "The change could not be saved. Check your inputs and permissions, then retry."}</p>}
      {failed ? <p className="auth-error" role="alert">Catalogue management data is unavailable. Try again later.</p>
        : rows.length === 0 ? <p role="status">No products on this page.</p>
          : <ul>
            {rows.slice(0, pageSize).map(product => <li key={product.id}>
              <strong>{product.name}</strong> — {product.sku}
              <p className="muted small">Publication: {product.status} / Availability: {product.availability}</p>
              <p><Link className="text-link" href={`/admin/products/${product.id}`}>Review or edit public details</Link></p>
              {writesEnabled && <form className="notice auth-form" action={updateProductStatus}>
                <input type="hidden" name="id" value={product.id} />
                <input type="hidden" name="updated_at" value={product.updated_at} />
                <label htmlFor={`status-${product.id}`}>Publication for {product.sku}</label>
                <select id={`status-${product.id}`} name="status" defaultValue={product.status}>
                  <option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option>
                </select>
                <label htmlFor={`stock-${product.id}`}>Availability for {product.sku}</label>
                <select id={`stock-${product.id}`} name="availability" defaultValue={product.availability}>
                  <option value="in_stock">In stock</option><option value="limited_stock">Limited stock</option><option value="out_of_stock">Out of stock</option><option value="enquire">Enquire</option>
                </select>
                <label><input type="checkbox" name="confirmed" value="yes" required /> I confirm these stock and publication changes.</label>
                <button className="button" type="submit">Save status</button>
              </form>}
            </li>)}
          </ul>}
      <nav className="actions" aria-label="Staff catalogue pagination">
        {page > 1 && <Link className="button button-outline" href={`/admin?page=${page - 1}`}>Previous page</Link>}
        <span>Page {page}</span>
        {!failed && hasNext && page < 10000 && <Link className="button button-outline" href={`/admin?page=${page + 1}`}>Next page</Link>}
      </nav>
      <p><Link className="text-link" href="/admin/import">Preview stock/publication CSV</Link></p>
      {access.role === "owner" && <p><Link className="text-link" href="/admin/audit">Review product change records</Link></p>}
      <Link className="text-link" href="/dealer/account">Account and sign out</Link>
    </section>
  );
}