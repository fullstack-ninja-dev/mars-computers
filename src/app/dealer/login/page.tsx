import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { dealerAuthEnabled } from "@/lib/auth-settings";
import { loginDealer } from "./actions";

export const metadata: Metadata = { title: "Dealer access" };
export const dynamic = "force-dynamic";

export default async function DealerAccessPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const enabled = dealerAuthEnabled();
  const { error, message } = await searchParams;
  return (
    <section className="section narrow">
      <p className="eyebrow accent">PRIVATE PRICING / APPROVED ACCOUNTS</p>
      <h1 className="page-title">Dealer access</h1>
      <p>Our staff register and approve dealer accounts. There is no open self-registration.</p>
      {enabled ? <form className="notice auth-form" action={loginDealer}>
        <h2>Sign in to your account</h2>
        {message === "password-updated" && <p role="status">Password updated. Sign in with your new password.</p>}
        {error && <p className="auth-error" role="alert">{error === "unavailable" ? "Login is temporarily unavailable." : "Unable to sign in. Check your details or try again later."}</p>}
        <div><label htmlFor="dealer-email">Email address</label><input id="dealer-email" name="email" type="email" autoComplete="username" required maxLength={254} /></div>
        <div><label htmlFor="dealer-password">Password</label><input id="dealer-password" name="password" type="password" autoComplete="current-password" required maxLength={128} /></div>
        <button className="button" type="submit">Sign in</button>
        <Link className="text-link" href="/dealer/recovery">Forgot your password?</Link>
        <p className="muted small">Staff-provisioned accounts only. Use your staff invitation email to set your password.</p>
      </form> : <div className="notice" role="status">
        <h2>Login is not enabled yet</h2>
        <p className="muted">The login flow is implemented but disabled until the Supabase schema, security policies, and Auth configuration are verified. Invitation/password setup and recovery remain unverified with live email delivery; staff administration is still pending.</p>
        <p>Do not enter account credentials anywhere in this preview.</p>
      </div>}
      <div className="notice">
        <h2>How pricing will work</h2>
        <ul>
          <li>Visitors can browse public products, never dealer prices.</li>
          <li>Only approved, active dealers may retrieve eligible prices.</li>
          <li>The store controls a global pricing switch and per-product visibility.</li>
          <li>When pricing is disabled, the catalogue shows &ldquo;Contact for price.&rdquo;</li>
        </ul>
        <Link className="text-link" href="/catalogue">Continue browsing parts <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
