import Link from "next/link";
import type { PublicProduct } from "@/lib/catalogue";

export function ProductCard({ product }: { product: PublicProduct }) {
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-art" aria-label={`View ${product.name}`}>
        <span className="part-illustration" aria-hidden="true">{product.category.slice(0, 3).toUpperCase()}</span>
        <span className="demo-label">DEMO</span>
      </Link>
      <div className="product-copy">
        <p className="eyebrow">{product.category}</p>
        <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
        <p className="stock"><span aria-hidden="true">●</span> {product.availability} <span className="muted">(demo)</span></p>
        <p className="price-notice">Contact for price</p>
        <p className="muted small">GST treatment pending confirmation.</p>
        <p className="muted small">Dealer login required for eligible prices.</p>
        <Link className="detail-link" href={`/products/${product.slug}`}>Explore specifications <span aria-hidden="true">↗</span></Link>
      </div>
    </article>
  );
}