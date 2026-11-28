"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { dealerAuthEnabled } from "@/lib/auth-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const passwordInput = z.object({
  token_hash: z.string().regex(/^[a-fA-F0-9]{64}$/),
  type: z.enum(["invite", "recovery"]),
  password: z.string().min(12).max(128),
  confirmation: z.string(),
}).refine((value) => value.password === value.confirmation);

export async function setDealerPassword(formData: FormData) {
  if (!dealerAuthEnabled()) redirect("/dealer/login?error=unavailable");
  const parsed = passwordInput.safeParse({
    token_hash: formData.get("token_hash"),
    type: formData.get("type"),
    password: formData.get("password"),
    confirmation: formData.get("confirmation"),
  });
  // Never retain email tokens or passwords in an error redirect.
  if (!parsed.success) redirect("/dealer/password?error=invalid");

  let failed = false;
  try {
    const client = await createSupabaseServerClient({ writableCookies: true });
    try {
      const { error, data } = await client.auth.verifyOtp({
        token_hash: parsed.data.token_hash,
        type: parsed.data.type,
      });
      if (error || !data.user || !data.session) {
        failed = true;
      } else {
        const result = await client.auth.updateUser({ password: parsed.data.password });
        failed = Boolean(result.error);
      }
    } finally {
      // Require a fresh password login, including after provider exceptions.
      const signedOut = await client.auth.signOut({ scope: "local" });
      failed = failed || Boolean(signedOut.error);
    }
  } catch {
    failed = true;
  }
  if (failed) redirect("/dealer/password?error=invalid");
  redirect("/dealer/login?message=password-updated");
}