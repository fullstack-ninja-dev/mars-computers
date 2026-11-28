"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { dealerAuthEnabled } from "@/lib/auth-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const credentials = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export async function loginDealer(formData: FormData) {
  if (!dealerAuthEnabled()) redirect("/dealer/login?error=unavailable");
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect("/dealer/login?error=invalid");

  const client = await createSupabaseServerClient({ writableCookies: true });
  // Never log credentials or surface provider errors/account existence.
  let failed = false;
  try {
    const { error } = await client.auth.signInWithPassword(parsed.data);
    failed = Boolean(error);
  } catch {
    failed = true;
  }
  if (failed) redirect("/dealer/login?error=invalid");
  redirect("/dealer/account");
}

export async function logoutDealer() {
  if (!dealerAuthEnabled()) redirect("/dealer/login");
  const client = await createSupabaseServerClient({ writableCookies: true });
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) redirect("/dealer/account?error=logout");
  redirect("/dealer/login");
}