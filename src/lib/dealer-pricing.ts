import "server-only";

import { dealerAuthEnabled } from "@/lib/auth-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export function formatDealerPrice(amount: unknown): string | null {
  if (typeof amount === "number" && !Number.isSafeInteger(amount)) return null;
  if (typeof amount !== "number" && typeof amount !== "string") return null;
  const raw = String(amount);
  if (raw.length > 19 || !/^[1-9]\d*$/.test(raw)) return null;
  const paise = BigInt(raw);
  if (paise > BigInt("9223372036854775807")) return null;
  const rupees = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(paise / BigInt(100));
  return `₹${rupees}.${String(paise % BigInt(100)).padStart(2, "0")}`;
}

export async function getDealerPrice(slug: unknown): Promise<string | null> {
  if (!dealerAuthEnabled() || process.env.DEALER_PRICES_ENABLED !== "true"
    || process.env.CATALOGUE_SOURCE !== "supabase"
    || typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
    || slug.length > 200) return null;

  try {
    const client = await createSupabaseServerClient();
    const { data: { user }, error: userError } = await client.auth.getUser();
    if (userError || !user) return null;
    const { data: profile, error: profileError } = await client
      .from("dealer_profiles").select("approved,active")
      .eq("user_id", user.id).maybeSingle();
    if (profileError || profile?.approved !== true || profile?.active !== true) return null;
    const { data: product, error: productError } = await client
      .from("products").select("id").eq("slug", slug)
      .eq("status", "published").maybeSingle();
    if (productError || !product) return null;
    // Session client only: current global/product visibility is enforced by RLS.
    const { data: price, error: priceError } = await client
      .from("product_prices").select("amount_paise")
      .eq("product_id", product.id).eq("visibility", "dealer_price").maybeSingle();
    if (priceError || !price) return null;
    return formatDealerPrice(price.amount_paise);
  } catch {
    return null;
  }
}