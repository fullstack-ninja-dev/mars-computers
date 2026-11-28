import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfig } from "./config";

// Request scoped. Never use a service-role client for public catalogue reads.
export async function createSupabaseServerClient({ writableCookies = false }: { writableCookies?: boolean } = {}) {
  const cookieStore = await cookies();

  return createServerClient(
    supabaseConfig.url,
    supabaseConfig.publishableKey,
    {
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        // Only Server Actions may write cookies here. Proxy handles refresh
        // before Server Components render.
        setAll(values) {
          if (!writableCookies) return;
          for (const { name, value, options } of values) {
            cookieStore.set(name, value, options);
          }
        },
      },
    },
  );
}