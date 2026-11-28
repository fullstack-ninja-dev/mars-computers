import type { Metadata } from "next";
import Link from "next/link";
import { dealerAuthEnabled } from "@/lib/auth-settings";
import { setDealerPassword } from "./actions";

export const metadata: Metadata = {
  title: "Set dealer password",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function PasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token_hash?: string; type?: string; error?: string }>;
}) {
  const params = await searchParams;
  const valid = typeof params.token_hash === "string"
    && /^[a-fA-F0-9]{64}$/.test(params.token_hash)
    && (params.type === "invite" || params.type === "recovery");
  return (
    <section className="section narrow">
      <h1 className="page-title">Set your dealer password</h1>
      {!dealerAuthEnabled() ? <div className="notice" role="status">
        <p>Password setup is disabled until backend security and email delivery are verified.</p>
        <p>Do not enter credentials in this preview.</p>
      </div> : !valid || params.error ? <div className="notice" role="alert">
        <p>This link is invalid, expired, or the password could not be updated. Reopen your email link to retry, or request a new link.</p>
        <Link className="text-link" href="/dealer/recovery">Request password recovery</Link>
      </div> : <form className="notice auth-form" action={setDealerPassword}>
        <p>Use a unique password of 12–128 characters. Opening this page does not consume your email link.</p>
        <input type="hidden" name="token_hash" value={params.token_hash} />
        <input type="hidden" name="type" value={params.type} />
        <div><label htmlFor="new-password">New password</label><input id="new-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></div>
        <div><label htmlFor="confirm-password">Confirm password</label><input id="confirm-password" name="confirmation" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></div>
        <button className="button" type="submit">Set password</button>
        <p>Setting a password does not approve a dealer account or grant price access.</p>
      </form>}
      <Link className="text-link" href="/dealer/login">Back to sign in</Link>
    </section>
  );
}