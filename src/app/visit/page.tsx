import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Visit the store" };

export default function VisitPage() {
  return (
    <section className="section narrow">
      <p className="eyebrow accent">BUSINESS DETAILS PENDING</p>
      <h1 className="page-title">Visit the store</h1>
      <p>Verified store details have not yet been supplied. Do not use this development preview to plan a journey.</p>
      <div className="notice">
        <h2>Store information</h2>
        <dl>
          <dt>Address</dt><dd>Pending owner verification.</dd>
          <dt>Opening hours and holidays</dt><dd>Pending owner verification.</dd>
          <dt>Directions and accessibility</dt><dd>Pending owner verification.</dd>
        </dl>
      </div>
      <p>No map or directions link is provided until the correct location is confirmed. Product availability is informational and does not reserve stock.</p>
      <Link className="text-link" href="/contact">Contact information</Link>
    </section>
  );
}