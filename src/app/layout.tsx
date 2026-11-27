import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Mars Computers | Parts catalogue", template: "%s | Mars Computers" },
  description: "Explore the Mars Computers component catalogue. Dealer pricing requires approved access.",
  // Keep demo content out of search results until verified business data is ready.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <div className="demo-banner">Development preview · Synthetic products · No live prices or enquiries</div>
        <header className="header">
          <Link className="brand" href="/" aria-label="Mars Computers home">
            <span className="brand-mark" aria-hidden="true">M</span>
            <span>MARS<span className="brand-subtitle">COMPUTERS</span></span>
          </Link>
          <nav aria-label="Main navigation">
            <Link href="/catalogue">Explore parts</Link>
            <Link className="button button-outline" href="/dealer/login">Dealer access</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="footer">
          <div><strong>Mars Computers</strong><p>Parts for your next build. Catalogue first, no checkout.</p></div>
          <div><span className="eyebrow">Store details pending</span><p>Phone, WhatsApp, address and hours will be added before launch.</p></div>
          <p className="muted">All current products and specifications are synthetic demo data. Availability is not live.</p>
        </footer>
      </body>
    </html>
  );
}