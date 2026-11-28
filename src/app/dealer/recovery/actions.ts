"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { dealerAuthEnabled } from "@/lib/auth-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function recoverDealerPassword(formData: FormData) {
  if (!dealerAuthEnabled()) redirect("/dealer/login?error=unavailable");
  const email = z.string().trim().email().max(254).safeParse(formData.get("email"));
  if (!email.success) redirect("/dealer/recovery?error=invalid");

  try {
    // No request Host header or caller-supplied redirect is trusted.
    const origin = new URL(process.env.AUTH_SITE_URL || "");
    const localDevelopment = process.env.NODE_ENV !== "production"
      && ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
    if ((origin.protocol === "https:" || (localDevelopment && origin.protocol === "http:"))
      && !origin.username && !origin.password && !origin.search && !origin.hash
      && origin.pathname === "/") {
      const client = await createSupabaseServerClient({ writableCookies: true });
      await client.auth.resetPasswordForEmail(email.data, {
        redirectTo: `${origin.origin}/dealer/password`,
      });
    }
  } catch {
    // Never expose provider errors, account existence, or email addresses.
  }
  redirect("/dealer/recovery?message=sent");
}