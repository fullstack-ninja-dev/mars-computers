import type { Metadata } from "next";
import Link from "next/link";
import { dealerAuthEnabled } from "@/lib/auth-settings";
import { recoverDealerPassword } from "./actions";

export const metadata: Metadata = {
  title: "Recover dealer password",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function RecoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;
  return (
    <section className="section narrow">
      <h1 className="page-title">Recover dealer password</h1>
      {!dealerAuthEnabled() ? <div className="notice" role="status">
        <p>Password recovery is disabled until backend security and email delivery are verified.</p>
        <p>Do not enter credentials in this preview.</p>
      </div> : message === "sent" ? <div className="notice" role="status">
        <p>If the account is eligible, recovery instructions will be sent. Check your inbox and spam folder. If nothing arrives, contact staff through a verified channel.</p>
      </div> : <form className="notice auth-form" action={recoverDealerPassword}>
        <p>For existing staff-provisioned accounts only. This does not register or approve an account.</p>
        {error && <p className="auth-error" role="alert">Enter a valid email address.</p>}
        <div><label htmlFor="recovery-email">Email address</label><input id="recovery-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
        <button className="button" type="submit">Request recovery link</button>
      </form>}
      <Link className="text-link" href="/dealer/login">Back to sign in</Link>
    </section>
  );
}