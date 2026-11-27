"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfig } from "./config";

// Foundation for future Auth UI. No login or admin flow is implemented yet.
export function createSupabaseBrowserClient() {
  return createBrowserClient(supabaseConfig.url, supabaseConfig.publishableKey);
}