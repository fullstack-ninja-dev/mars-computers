// Public client configuration only. This key is not a service-role or secret key.
// Database protection depends on tested RLS policies, not on hiding this key.
export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://qkcvxryjvxmrszpihvwl.supabase.co",
  publishableKey:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    "sb_publishable_RV_YssOaE5aIjB7lcB78Ww_0MUPaJP4",
};