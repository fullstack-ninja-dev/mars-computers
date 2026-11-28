import Link from "next/link";
import { ArrowUpRight, CheckCircle2, CircleHelp, CircleX, Clock3 } from "lucide-react";
import { ComponentArt } from "@/components/component-art";
import type { PublicProduct } from "@/lib/catalogue";

export function ProductCard({ product }: { product: PublicProduct }) {
  const StatusIcon = product.availability === "In stock" ? CheckCircle2 :
    product.availability === "Out of stock" ? CircleX :
    product.availability === "Limited stock" ? Clock3 : CircleHelp;
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-art" aria-label={`View ${product.name}`}>
        <ComponentArt category={product.category} representative={product.isDemo} />
        <span className="demo-label">{product.isDemo ? "DEMO · REPRESENTATIVE PHOTO" : "IMAGE PENDING"}</span>
      </Link>
      <div className="product-copy">
        <p className="eyebrow">{product.category}</p>
        <h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3>
        <p className={`stock ${product.availability === "Out of stock" ? "stock-out" : product.availability === "In stock" ? "stock-in" : "stock-enquire"}`}><StatusIcon className="inline-icon" size={14} aria-hidden="true" /> {product.availability} <span className="muted">{product.isDemo ? "(demo)" : "— confirm with staff"}</span></p>
        <p className="price-notice">Contact for price</p>
        <p className="muted small">GST treatment pending confirmation.</p>
        <p className="muted small">Dealer login required for eligible prices.</p>
        <Link className="detail-link" href={`/products/${product.slug}`}>Explore specifications <ArrowUpRight className="inline-icon" size={16} aria-hidden="true" /></Link>
      </div>
    </article>
  );
}