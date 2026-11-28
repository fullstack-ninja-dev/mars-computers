import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getStaffAccess } from "@/lib/staff-access";
import { updateProductDetails } from "../../actions";

export const metadata: Metadata = {
  title: "Edit public product details",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function ProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await getStaffAccess();
  if (!access) redirect("/dealer/login");
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) redirect("/admin?error=invalid");
  let product: {
    id: string; name: string; sku: string; brand: string; model: string;
    description: string; specifications: Record<string, unknown>; updated_at: string;
  } | null = null;
  try {
    const result = await access.client.from("products")
      .select("id,name,sku,brand,model,description,specifications,updated_at")
      .eq("id", id).maybeSingle();
    if (!result.error) product = result.data;
  } catch {
    // Keep provider diagnostics and submitted data out of the response.
  }
  const writable = process.env.STAFF_WRITES_ENABLED === "true";
  return (
    <section className="section narrow">
      <h1 className="page-title">Public product details</h1>
      <p>These fields are public when the product is published. Never enter dealer prices, personal information, or confidential notes.</p>
      {!product ? <p role="alert">Product unavailable or no longer accessible.</p> : <>
        <p><strong>SKU:</strong> {product.sku}. SKU, URL slug and category changes are not supported by this editor.</p>
        {!writable && <p role="status">Writes are disabled pending database security and audit verification.</p>}
        <form className="notice auth-form" action={updateProductDetails}>
          <input type="hidden" name="id" value={product.id} />
          <input type="hidden" name="updated_at" value={product.updated_at} />
          <div><label htmlFor="product-name">Product name</label><input id="product-name" name="name" defaultValue={product.name} maxLength={200} required disabled={!writable} /></div>
          <div><label htmlFor="product-brand">Brand</label><input id="product-brand" name="brand" defaultValue={product.brand} maxLength={100} disabled={!writable} /></div>
          <div><label htmlFor="product-model">Model</label><input id="product-model" name="model" defaultValue={product.model} maxLength={100} disabled={!writable} /></div>
          <div><label htmlFor="product-description">Public description</label><textarea id="product-description" name="description" defaultValue={product.description} maxLength={10000} rows={6} disabled={!writable} /></div>
          <div><label htmlFor="product-specifications">Specifications (JSON)</label><textarea id="product-specifications" name="specifications" defaultValue={JSON.stringify(product.specifications, null, 2)} maxLength={20000} rows={12} disabled={!writable} /></div>
          <p className="muted small">Use a JSON object with up to 50 string values. Keys: 1–100 characters; values: up to 1,000 characters. Category-specific guided forms are still pending.</p>
          {writable && <>
            <label><input type="checkbox" name="confirmed" value="yes" required /> I reviewed these public details and confirm the changes.</label>
            <button className="button" type="submit">Save public details</button>
          </>}
        </form>
      </>}
      <Link className="text-link" href="/admin">Back to staff catalogue</Link>
    </section>
  );
}