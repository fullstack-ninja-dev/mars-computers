import { pathToFileURL } from "node:url";

const protectedTables = [
  "product_prices",
  "dealer_profiles",
  "staff_members",
  "store_settings",
];

export function validateConfiguration(env) {
  const url = new URL(env.NEXT_PUBLIC_SUPABASE_URL || "");
  const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new Error("Use HTTPS, or HTTP for a local disposable database.");
  }
  if (url.username || url.password || url.search || url.hash || url.pathname !== "/") {
    throw new Error("Use the Supabase project origin without credentials or a path.");
  }
  // A privileged key would invalidate anonymous permission checks.
  if (key.startsWith("sb_publishable_")) {
    return { origin: url.origin, key };
  }
  if (key.split(".").length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString());
      if (payload.role === "anon") return { origin: url.origin, key };
    } catch {
      // Never include key contents in diagnostics.
    }
  }
  throw new Error("Supply a publishable key or legacy anon key, never a secret/service-role key.");
}

export async function verifyAnonymousAccess(configuration, request = fetch) {
  const { origin, key } = configuration;
  const headers = { apikey: key, Accept: "application/json" };
  // Legacy anon JWTs need Authorization; new publishable keys are not JWTs.
  if (!key.startsWith("sb_publishable_")) headers.Authorization = `Bearer ${key}`;

  async function read(path) {
    let response;
    try {
      response = await request(`${origin}/rest/v1/${path}`, {
        method: "GET",
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(15000),
        cache: "no-store",
      });
    } catch {
      throw new Error("REST request failed; check connectivity and project configuration.");
    }
    let body;
    try {
      body = await response.json();
    } catch {
      throw new Error("REST returned an unexpected non-JSON response.");
    }
    return { status: response.status, body };
  }

  const publicRead = await read("products?select=id&limit=1");
  if (publicRead.status !== 200 || !Array.isArray(publicRead.body)) {
    throw new Error("Public products query failed; apply/review the schema before verification.");
  }

  const unpublished = await read("products?select=id&status=neq.published&limit=1");
  if (unpublished.status !== 200 || !Array.isArray(unpublished.body) || unpublished.body.length) {
    throw new Error("Unpublished product visibility check failed.");
  }

  for (const table of protectedTables) {
    const result = await read(`${table}?select=*&limit=1`);
    const denied = [401, 403].includes(result.status) && result.body?.code === "42501";
    const empty = result.status === 200 && Array.isArray(result.body) && result.body.length === 0;
    if (!denied && !empty) {
      throw new Error(`Anonymous access boundary failed for ${table}; response contents withheld.`);
    }
  }
  return [
    "Public products endpoint responds.",
    "Unpublished product query returned no rows.",
    "Anonymous protected-table queries returned permission denial or no rows.",
    "Read-only probe passed; empty tables are not proof of RLS. Seed and run the SQL suite separately.",
  ];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const configuration = validateConfiguration(process.env);
    const results = await verifyAnonymousAccess(configuration);
    for (const result of results) console.log(result);
  } catch {
    console.error("Anonymous verification FAILED. Check configuration, schema, grants, and RLS. No response data logged.");
    process.exitCode = 1;
  }
}