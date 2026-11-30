import type { Metadata } from "next";
import Link from "next/link";
import { catalogueMode } from "@/lib/catalogue-repository";
import { categories } from "@/lib/catalogue";
import { NavigationHeader } from "@/components/site-header";
import "./globals.css";
import "./reference.css";
import "./navigation.css";

export const metadata: Metadata = {
  title: { default: "Mars Computers | Parts catalogue", template: "%s | Mars Computers" },
  description: "Explore the Mars Computers component catalogue. Dealer pricing requires approved access.",
  // Keep demo content out of search results until verified business data is ready.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const isDemo = catalogueMode() === "demo";
  return (
    <html lang="en-IN">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <div className="demo-banner">{isDemo ? "Development preview · Synthetic products · No live prices or enquiries" : "Development preview · Supabase catalogue · Dealer pricing not connected"}</div>
        <div className="utility-bar"><div className="retail-container"><span>Store helpline · Contact details pending</span><Link href="/dealer/login">Dealer access</Link></div></div>
        <NavigationHeader />
        <main id="main">{children}</main>
        <section className="reference-footer-benefits" aria-label="Browsing information"><div className="reference-container">
          <div><strong>Components</strong><span>Parts for your next build</span></div><div><strong>Specifications</strong><span>Browse component details</span></div><div><strong>Private pricing</strong><span>Approved dealers only</span></div><div><strong>Availability</strong><span>Confirm with staff</span></div><div><strong>No checkout</strong><span>Catalogue & enquiries</span></div>
        </div></section>
        <footer className="reference-footer">
          <div className="reference-container reference-footer-grid">
            <div className="footer-store"><strong className="footer-wordmark">MARS<span>COMPUTERS</span></strong><p>Computer components & peripherals.</p><p className="muted">Store address, phone, WhatsApp and opening hours are pending verification.</p><span className="contact-pending">Contact details coming soon</span></div>
            <div><h2>Information</h2><Link href="/about">About Mars Computers</Link><Link href="/visit">Visit the store</Link><Link href="/contact">Contact information</Link><Link href="/privacy">Draft privacy notice</Link><Link href="/catalogue">Product catalogue</Link><Link href="/dealer/login">Dealer access</Link><Link href="/image-credits">Product photo credits</Link><p>GST treatment pending confirmation.</p><p>Business information will be added before launch.</p></div>
            <div><h2>Categories</h2>{categories.slice(0, 6).map(category => <Link key={category} href={`/catalogue?category=${encodeURIComponent(category)}`}>{category}</Link>)}</div>
            <div><h2>Other Links</h2><Link href="/">Home</Link><Link href="/#brands-heading">Brands</Link><Link href="/catalogue?category=Monitors">Monitors</Link><Link href="/catalogue?category=Keyboards">Peripherals</Link><p>PC builder planned for a later phase.</p></div>
          </div>
          <div className="reference-copyright"><div className="reference-container"><span>© {new Date().getFullYear()} Mars Computers · Development preview</span><span>{isDemo ? "Synthetic demo catalogue · Not actual stock" : "Confirm availability with staff"}</span></div></div>
        </footer>
      </body>
    </html>
  );
}