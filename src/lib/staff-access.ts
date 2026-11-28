import "server-only";

import { dealerAuthEnabled } from "@/lib/auth-settings";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getStaffAccess() {
  if (!dealerAuthEnabled() || process.env.STAFF_ADMIN_ENABLED !== "true"
    || process.env.CATALOGUE_SOURCE !== "supabase") return null;

  try {
    const client = await createSupabaseServerClient();
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return null;
    const { data: member, error: memberError } = await client
      .from("staff_members").select("role,active")
      .eq("user_id", user.id).maybeSingle();
    if (memberError || member?.active !== true
      || !["staff", "owner"].includes(member.role)) return null;
    return { client, userId: user.id, role: member.role as "staff" | "owner" };
  } catch {
    return null;
  }
}