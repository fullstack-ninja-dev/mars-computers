import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "About Mars Computers" };

export default function AboutPage() {
  return (
    <section className="section narrow">
      <p className="eyebrow accent">DEVELOPMENT PREVIEW</p>
      <h1 className="page-title">About Mars Computers</h1>
      <p>This preview demonstrates a computer-components and peripherals catalogue for Mars Computers. Verified business identity, store history, branding and photographs are pending owner confirmation.</p>
      <div className="notice">
        <h2>A catalogue, not an online shop</h2>
        <p>Browse component information and availability. There is no cart, checkout, payment, delivery or reservation service on this website.</p>
        <p>Synthetic demo products are not actual stock. Representative category photographs do not depict the exact demo models or verify their specifications.</p>
      </div>
      <h2>Dealer access</h2>
      <p>Dealer accounts are intended to be provisioned and approved by staff. Public registration is not offered. Authentication and private pricing remain disabled pending security and live-service verification.</p>
      <h2>Before making a purchase</h2>
      <p>Confirm specifications, compatibility, warranty, availability and any price directly with staff using verified contact details once supplied. GST treatment is pending confirmation.</p>
      <div className="actions">
        <Link className="button" href="/catalogue">Browse catalogue</Link>
        <Link className="text-link" href="/visit">Store visit information</Link>
        <Link className="text-link" href="/contact">Contact information</Link>
      </div>
    </section>
  );
}