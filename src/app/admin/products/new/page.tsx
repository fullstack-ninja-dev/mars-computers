import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffAccess } from "@/lib/staff-access";
import { createDraftProduct } from "../../actions";

export const metadata: Metadata = {
  title: "Create draft product",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const access = await getStaffAccess();
  if (!access) redirect("/dealer/login");
  const writable = process.env.STAFF_WRITES_ENABLED === "true";
  let categories: Array<{ id: string; name: string }> = [];
  let failed = false;
  try {
    const result = await access.client.from("categories").select("id,name")
      .order("name").limit(100);
    failed = Boolean(result.error);
    categories = failed ? [] : result.data ?? [];
  } catch {
    failed = true;
  }
  return (
    <section className="section narrow">
      <h1 className="page-title">Create draft product</h1>
      <p>Public fields only. Never enter confidential prices or personal information. New products start as drafts with Enquire availability.</p>
      {!writable ? <p role="status">Product creation is disabled pending security and audit verification.</p>
        : failed || !categories.length ? <p role="alert">Categories are unavailable. Create verified categories before adding products.</p>
          : <form className="notice auth-form" action={createDraftProduct}>
            <div><label htmlFor="new-name">Product name</label><input id="new-name" name="name" maxLength={200} required /></div>
            <div><label htmlFor="new-sku">Unique SKU</label><input id="new-sku" name="sku" maxLength={100} pattern={"[A-Za-z0-9][A-Za-z0-9._\\/\\-]*"} required /></div>
            <div><label htmlFor="new-slug">Unique URL slug</label><input id="new-slug" name="slug" maxLength={200} pattern="[a-z0-9]+(-[a-z0-9]+)*" required /></div>
            <div><label htmlFor="new-category">Category</label><select id="new-category" name="category_id" required>
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select></div>
            <div><label htmlFor="new-brand">Brand</label><input id="new-brand" name="brand" maxLength={100} /></div>
            <div><label htmlFor="new-model">Model</label><input id="new-model" name="model" maxLength={100} /></div>
            <div><label htmlFor="new-description">Public description</label><textarea id="new-description" name="description" maxLength={10000} rows={6} /></div>
            <div><label htmlFor="new-specifications">Specifications (JSON string values)</label><textarea id="new-specifications" name="specifications" defaultValue="{}" maxLength={20000} rows={8} required /></div>
            <p>Duplicate SKU/slug or missing category prevents creation; existing products are never overwritten.</p>
            <label><input type="checkbox" name="confirmed" value="yes" required /> I confirm these details are suitable for a public catalogue.</label>
            <button className="button" type="submit">Create draft</button>
          </form>}
      <Link className="text-link" href="/admin">Back to staff catalogue</Link>
    </section>
  );
}