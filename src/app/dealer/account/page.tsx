import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { dealerAuthEnabled } from "@/lib/auth-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logoutDealer } from "../login/actions";

export const metadata: Metadata = { title: "Dealer account" };
export const dynamic = "force-dynamic";

export default async function DealerAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!dealerAuthEnabled()) redirect("/dealer/login");
  const client = await createSupabaseServerClient();
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError || !user) redirect("/dealer/login");

  const { data: profile, error: profileError } = await client
    .from("dealer_profiles")
    .select("business_name,approved,active")
    .eq("user_id", user.id)
    .maybeSingle();
  const { error } = await searchParams;
  const eligible = !profileError && profile?.approved === true && profile?.active === true;

  return (
    <section className="section narrow">
      <p className="breadcrumb"><Link href="/">Home</Link> / Dealer account</p>
      <h1 className="page-title">Your dealer account</h1>
      <p className="muted">Signed in as {user.email}</p>
      {error === "logout" && <p className="auth-error" role="alert">Sign out failed. Please try again.</p>}
      <div className="notice" role="status">
        <h2>{profileError ? "Account status unavailable" : eligible ? "Approved, active dealer" : "Dealer access not approved or inactive"}</h2>
        {profileError ? <p>We could not verify your dealer status. Access remains restricted; please try again later.</p> : <>
          {profile && <p><strong>Business:</strong> {profile.business_name}</p>}
          <p>{eligible
            ? "Your account meets the dealer-status requirements. Price visibility still depends on store and product settings."
            : "Staff must register, approve, and activate your dealer profile. Signing in does not grant dealer-price access."}</p>
        </>}
        <p className="muted small">Dealer-price display is not connected in this milestone. No prices are retrieved by this page.</p>
      </div>
      <div className="actions account-actions">
        <Link className="button button-outline" href="/catalogue">Browse catalogue</Link>
        <form action={logoutDealer}><button className="button" type="submit">Sign out</button></form>
      </div>
    </section>
  );
}