import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { dealerAuthEnabled } from "@/lib/auth-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDealerPrice } from "@/lib/dealer-pricing";
import { logoutDealer } from "../login/actions";

export const metadata: Metadata = { title: "Dealer account" };
export const dynamic = "force-dynamic";

export default async function DealerAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; product?: string }>;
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
  const { error, product } = await searchParams;
  const eligible = !profileError && profile?.approved === true && profile?.active === true;
  const pricingEnabled = process.env.DEALER_PRICES_ENABLED === "true"
    && process.env.CATALOGUE_SOURCE === "supabase";
  const price = eligible && pricingEnabled && product ? await getDealerPrice(product) : null;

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
        {!pricingEnabled && <p className="muted small">Dealer-price lookup is disabled pending live security verification.</p>}
      </div>
      {eligible && pricingEnabled && <div className="notice">
        <h2>Check an eligible dealer price</h2>
        <form className="auth-form" action="/dealer/account" method="get">
          <div><label htmlFor="price-product">Product URL slug</label><input id="price-product" name="product" type="text" maxLength={200} required placeholder="product-slug-from-catalogue-url" /></div>
          <button className="button" type="submit">Check price</button>
        </form>
        {product && <p role="status"><strong>{price ?? "Contact for price"}</strong></p>}
        <p className="muted small">GST treatment pending confirmation. Availability and prices must be confirmed with staff. Hidden, missing, or unavailable prices are never shown as zero.</p>
      </div>}
      <div className="actions account-actions">
        <Link className="button button-outline" href="/catalogue">Browse catalogue</Link>
        <form action={logoutDealer}><button className="button" type="submit">Sign out</button></form>
      </div>
    </section>
  );
}