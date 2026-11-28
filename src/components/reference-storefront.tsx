import Link from "next/link";
import { ArrowRight, Cpu, FileText, LockKeyhole, MessageCircle } from "lucide-react";
import { ComponentArt } from "@/components/component-art";
import { FeaturedCollection } from "@/components/featured-collection";
import type { PublicProduct } from "@/lib/catalogue";

const tiles = [
  ["Processors", "Processor"],
  ["Motherboards", "Motherboard"],
  ["Memory", "RAM"],
  ["Graphics cards", "Graphics Card"],
  ["Storage", "Storage"],
  ["Power supplies", "Power Supply"],
] as const;

export function ReferenceStorefront({ products, isDemo }: { products: PublicProduct[]; isDemo: boolean }) {
  return (
    <div className="reference-home">
      <section className="reference-banner" aria-labelledby="banner-heading">
        <div className="reference-banner-inner">
          <div className="reference-banner-copy">
            <p className="banner-kicker">MARS COMPUTERS · COMPONENT COLLECTION</p>
            <h1 id="banner-heading">Your next build.<br />A new level.</h1>
            <p>Explore the components at the heart of your PC.</p>
            <Link className="banner-link" href="/catalogue">Explore components <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></Link>
            <span className="banner-disclosure">Representative product photos · No promotional offer</span>
          </div>
          <div className="reference-banner-art" aria-hidden="true">
            <div className="banner-light" />
            <ComponentArt category="Cases" className="banner-case" />
            <ComponentArt category="Graphics cards" className="banner-graphics" />
            <span className="banner-wordmark">MARS<span>COMPUTERS</span></span>
          </div>
        </div>
      </section>

      <div className="reference-benefits" aria-label="Catalogue information">
        {[
          { text: "Parts & peripherals", Icon: Cpu },
          { text: "Browse specifications", Icon: FileText },
          { text: "Private dealer prices", Icon: LockKeyhole },
          { text: "Enquire with staff", Icon: MessageCircle },
        ].map(({ text, Icon }) =>
          <div key={text}><span aria-hidden="true"><Icon size={30} strokeWidth={1.6} /></span><strong>{text}</strong><small>No online checkout</small></div>
        )}
      </div>

      <section className="reference-promos reference-container" aria-label="Explore components">
        {[
          { category: "Graphics cards", title: "Graphics Card", style: "graphics-promo" },
          { category: "Processors", title: "Processor", style: "processor-promo" },
          { category: "Storage", title: "SSD & Storage", style: "storage-promo" },
        ].map(promo =>
          <Link key={promo.category} className={`reference-promo ${promo.style}`} href={`/catalogue?category=${encodeURIComponent(promo.category)}`}>
            <ComponentArt category={promo.category} />
            <div><h2>{promo.title}</h2><span>Explore now <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></span></div>
          </Link>
        )}
      </section>

      <div className="reference-wide-promos reference-container">
        <Link href="/catalogue?category=Monitors" className="wide-promo monitor-promo">
          <div><p className="banner-kicker">THE DESKTOP COLLECTION</p><h2>A fresh perspective.</h2><span>Explore monitors <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></span></div><ComponentArt category="Monitors" />
        </Link>
        <Link href="/dealer/login" className="wide-promo access-promo">
          <div><p className="banner-kicker">BUILT FOR DEALERS</p><h2>Your catalogue.<br />Your access.</h2><span>About dealer accounts <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></span></div><ComponentArt category="Processors" />
        </Link>
      </div>

      <section className="reference-categories reference-container" aria-labelledby="category-heading">
        <h2 id="category-heading" className="reference-heading">Shop by Category</h2>
        <div className="reference-category-grid">
          {tiles.map(([category, title]) =>
            <Link key={category} href={`/catalogue?category=${encodeURIComponent(category)}`}>
              <div className="category-picture"><ComponentArt category={category} /></div><span>{title}</span>
            </Link>
          )}
        </div>
      </section>

      <section className="reference-showcase reference-container" aria-label="Explore more parts">
        <Link href="/catalogue?category=Cases" className="showcase-wide"><div><p className="banner-kicker">MAKE ROOM FOR YOUR NEXT BUILD</p><h2>A home for<br />every component.</h2><span>Explore cases <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></span></div><ComponentArt category="Cases" /></Link>
        <Link href="/catalogue?category=Cooling" className="showcase-small"><ComponentArt category="Cooling" /><h2>Cooling essentials</h2><span>Explore cooling <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></span></Link>
        <Link href="/catalogue?category=Power%20supplies" className="showcase-small power-showcase"><ComponentArt category="Power supplies" /><h2>Power your possibilities</h2><span>Explore power supplies <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></span></Link>
      </section>

      <section className="reference-products reference-container" aria-label="Product collections">
        <p className="collection-disclosure">Photos illustrate categories, not exact demo models. <Link className="text-link" href="/image-credits">Photo credits and licences</Link>.</p>
        <FeaturedCollection products={products} isDemo={isDemo} />
        <Link className="see-all-products" href="/catalogue">See all products <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></Link>
      </section>

      <section className="reference-brands reference-container" aria-labelledby="brands-heading">
        <h2 id="brands-heading" className="reference-heading">Top Brands</h2>
        <p className="muted small">Verified brand listings and licensed logos will be added with the real catalogue.</p>
        <div className="brand-placeholder-grid">
          {["PROCESSORS", "GRAPHICS", "MEMORY", "STORAGE", "COOLING", "PERIPHERALS"].map(text =>
            <Link key={text} href="/catalogue"><span className="brand-placeholder">MARS<span>{text}</span></span><small>Demo catalogue</small></Link>
          )}
        </div>
      </section>
    </div>
  );
}