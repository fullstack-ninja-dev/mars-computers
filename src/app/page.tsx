import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { categories, demoProducts } from "@/lib/catalogue";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow accent">YOUR NEXT BUILD STARTS HERE</p>
          <h1>Serious parts.<br /><span>Endless possibilities.</span></h1>
          <p>Discover components and peripherals for your next PC. Explore specifications and availability, then speak to our team. Approved dealers get access to eligible pricing.</p>
          <div className="actions">
            <Link className="button" href="/catalogue">Explore the catalogue <span aria-hidden="true">→</span></Link>
            <Link className="text-link" href="/dealer/login">Dealer access</Link>
          </div>
          <div className="hero-notes"><span>Parts & peripherals</span><span>Staff-approved dealers</span><span>No online checkout</span></div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="chip"><span>MARS</span><small>BUILD SOMETHING GREAT</small></div>
          <span className="visual-caption">COMPONENTS / PERFORMANCE / POSSIBILITIES</span>
        </div>
      </section>
      <section className="section">
        <div className="section-heading"><div><p className="eyebrow">FIND YOUR COMPONENT</p><h2>Explore by category</h2></div><Link className="text-link" href="/catalogue">All parts →</Link></div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <Link className="category-card" key={category} href={`/catalogue?category=${encodeURIComponent(category)}`}>
              <span className="category-number">{String(index + 1).padStart(2, "0")}</span><strong>{category}</strong><span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="section-heading"><div><p className="eyebrow">A LOOK AT THE RANGE</p><h2>Featured demo parts</h2></div><span className="muted">Synthetic examples, not actual stock</span></div>
        <div className="product-grid">{demoProducts.slice(0, 4).map((product) => <ProductCard key={product.slug} product={product} />)}</div>
      </section>
      <section className="dealer-callout">
        <div><p className="eyebrow accent">BUILT FOR DEALERS</p><h2>Your catalogue. Your dealer access.</h2><p>Our team registers and approves dealer accounts. Pricing stays private and is displayed only when enabled by the store.</p></div>
        <Link className="button button-outline" href="/dealer/login">About dealer access →</Link>
      </section>
    </>
  );
}