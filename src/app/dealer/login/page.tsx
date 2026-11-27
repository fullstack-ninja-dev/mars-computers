import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Dealer access" };

export default function DealerAccessPage() {
  return (
    <section className="section narrow">
      <p className="eyebrow accent">PRIVATE PRICING / APPROVED ACCOUNTS</p>
      <h1 className="page-title">Dealer access</h1>
      <p>Our staff will register and approve dealer accounts. There will be no open self-registration.</p>
      <div className="notice" role="status">
        <h2>Login is not available yet</h2>
        <p className="muted">This is a development preview. Supabase authentication, invitations, password recovery, and the staff admin interface are not connected or implemented yet.</p>
        <p>Do not enter account credentials anywhere in this preview.</p>
      </div>
      <div className="notice">
        <h2>How pricing will work</h2>
        <ul>
          <li>Visitors can browse public products, never dealer prices.</li>
          <li>Only approved, active dealers may retrieve eligible prices.</li>
          <li>The store controls a global pricing switch and per-product visibility.</li>
          <li>When pricing is disabled, the catalogue shows “Contact for price.”</li>
        </ul>
        <Link className="text-link" href="/catalogue">Continue browsing parts →</Link>
      </div>
    </section>
  );
}