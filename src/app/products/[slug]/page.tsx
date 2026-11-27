import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { demoProducts } from "@/lib/catalogue";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = demoProducts.find((item) => item.slug === slug);
  return { title: product?.name ?? "Product not found" };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = demoProducts.find((item) => item.slug === slug);
  if (!product) notFound();

  return (
    <section className="section">
      <p className="breadcrumb"><Link href="/catalogue">Catalogue</Link> / {product.category}</p>
      <div className="product-detail">
        <div className="product-art" aria-label="Placeholder illustration, not a product photograph">
          <span className="part-illustration" aria-hidden="true">{product.category.slice(0, 3).toUpperCase()}</span>
          <span className="demo-label">SYNTHETIC DEMO PRODUCT</span>
        </div>
        <div>
          <p className="eyebrow accent">{product.category}</p>
          <h1 className="page-title">{product.name}</h1>
          <p className="muted">Model: {product.model}</p>
          <p>{product.description}</p>
          <p className="stock">{product.availability} (demo only)</p>
          <div className="notice">
            <p className="price-notice">Contact for price</p>
            <p className="muted small">GST treatment pending confirmation. No tax inclusion or rate is assumed.</p>
            <p className="muted">Eligible prices require an approved dealer account and store permission. No prices are included in this preview.</p>
            <Link className="text-link" href="/dealer/login">About dealer access →</Link>
          </div>
        </div>
      </div>
      <div className="section-heading" style={{ marginTop: "3rem" }}><h2>Demo specifications</h2></div>
      <table className="spec-table">
        <caption className="muted">Synthetic data — confirm real specifications with the store before selecting parts.</caption>
        <tbody>{Object.entries(product.specifications).map(([label, value]) => (
          <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>
        ))}</tbody>
      </table>
      <div className="notice"><h2>Enquiries coming soon</h2><p className="muted">Store contact details have not been supplied. No enquiry or reservation is sent from this preview.</p></div>
    </section>
  );
}