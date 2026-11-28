import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { getPublicProduct, listPublicProducts } from "@/lib/catalogue-repository";
import { ComponentArt } from "@/components/component-art";
import { ProductCard } from "@/components/product-card";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  return { title: product?.name ?? "Product not found" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getPublicProduct(slug);
  if (!product) notFound();
  const related = await listPublicProducts("", product.category, 1);
  const relatedProducts = related.products.filter(item => item.slug !== product.slug).slice(0, 4);

  return (
    <section className="section">
      <p className="breadcrumb"><Link href="/">Home</Link> / <Link href="/catalogue">Catalogue</Link> / <Link href={`/catalogue?category=${encodeURIComponent(product.category)}`}>{product.category}</Link></p>
      <div className="product-detail">
        <div className="product-art" aria-label={product.isDemo ? "Representative category photograph, not the exact demo model" : "Product photograph pending"}>
          <ComponentArt category={product.category} representative={product.isDemo} />
          <span className="demo-label">{product.isDemo ? "DEMO · REPRESENTATIVE PHOTO" : "IMAGE PENDING"}</span>
        </div>
        <div>
          <p className="eyebrow accent">{product.category}</p>
          <h1 className="page-title">{product.name}</h1>
          <p className="muted">Model: {product.model}</p>
          <p>{product.description}</p>
          <p className={`stock ${product.availability === "Out of stock" ? "stock-out" : product.availability === "In stock" ? "stock-in" : "stock-enquire"}`}>{product.availability} {product.isDemo ? "(demo only)" : "— confirm with staff"}</p>
          <div className="notice">
            <p className="price-notice">Contact for price</p>
            <p className="muted small">GST treatment pending confirmation. No tax inclusion or rate is assumed.</p>
            <p className="muted">Eligible prices require an approved dealer account and store permission. No prices are included in this preview.</p>
            <Link className="button" href="/dealer/login">Dealer access <ArrowRight size={16} aria-hidden="true" /></Link>
            <p className="small muted price-disclaimer">Availability is informational, not a reservation.</p>
          </div>
        </div>
      </div>
      <div className="section-heading" style={{ marginTop: "3rem" }}><h2>{product.isDemo ? "Demo specifications" : "Specifications"}</h2></div>
      <table className="spec-table">
        <caption className="muted">{product.isDemo ? "Synthetic data — confirm real specifications with the store before selecting parts." : "Confirm specifications and compatibility with the store before selecting parts."}</caption>
        <tbody>{Object.entries(product.specifications).map(([label, value]) => (
          <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>
        ))}</tbody>
      </table>
      <div className="notice enquiry-preview"><div><h2>Enquire about this part</h2><p className="muted">Verified store contacts are pending. No enquiry or reservation is sent from this preview.</p></div><div className="actions"><button className="button button-outline" type="button" disabled><MessageCircle size={16} aria-hidden="true" />WhatsApp · coming soon</button><button className="button button-outline" type="button" disabled><Phone size={16} aria-hidden="true" />Call store · coming soon</button></div></div>
      {relatedProducts.length > 0 && <section className="related-products" aria-labelledby="related-heading"><div className="section-heading"><h2 id="related-heading">More in {product.category}</h2><Link className="text-link" href={`/catalogue?category=${encodeURIComponent(product.category)}`}>View category <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></Link></div><div className="product-grid">{relatedProducts.map(item => <ProductCard key={item.slug} product={item} />)}</div></section>}
    </section>
  );
}