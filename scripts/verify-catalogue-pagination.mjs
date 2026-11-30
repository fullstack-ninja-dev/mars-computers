import { pathToFileURL } from "node:url";
import { validateConfiguration } from "./verify-anonymous-access.mjs";

const pageSize = 100;
const maximum = 2000;

// Anonymous GET-only smoke check. Stable counts do not guarantee a transactional snapshot.
export async function verifyCataloguePagination(configuration, request = fetch) {
  const { origin, key } = configuration;
  const headers = { apikey: key, Accept: "application/json", Prefer: "count=exact" };
  if (!key.startsWith("sb_publishable_")) headers.Authorization = `Bearer ${key}`;
  const seen = new Set();
  let total;
  let previous = "";
  let pages = 0;
  for (let offset = 0; offset < (total ?? 1); offset += pageSize) {
    let response;
    let body;
    try {
      response = await request(
        `${origin}/rest/v1/products?select=id,status&status=eq.published&order=id.asc&limit=${pageSize}&offset=${offset}`,
        { method: "GET", headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000) },
      );
      body = await response.json();
    } catch {
      throw new Error("Catalogue pagination request failed; response contents withheld.");
    }
    const range = response.headers?.get("content-range")?.match(/^(\d+)-(\d+)\/(\d+)$/);
    if (![200, 206].includes(response.status) || !Array.isArray(body) || !range) {
      throw new Error("Catalogue pagination requires a successful array response and exact Content-Range.");
    }
    const [, start, end, count] = range.map(Number);
    total ??= count;
    if (total <= pageSize || total > maximum) {
      throw new Error("Pagination evidence requires 101–2,000 published synthetic products.");
    }
    const expected = Math.min(pageSize, total - offset);
    if (count !== total || start !== offset || end !== offset + expected - 1 || body.length !== expected) {
      throw new Error("Catalogue count changed or a page was incomplete; rerun against stable fixtures.");
    }
    for (const row of body) {
      if (!row || typeof row.id !== "string" ||
          !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(row.id) ||
          row.status !== "published" || seen.has(row.id) || row.id <= previous ||
          Object.keys(row).some(field => !["id", "status"].includes(field))) {
        throw new Error("Catalogue page fields, visibility, ordering, or uniqueness check failed.");
      }
      seen.add(row.id);
      previous = row.id;
    }
    pages++;
  }
  return [
    `Read-only pagination passed: ${seen.size} published rows across ${pages} pages.`,
    "Stable counts are not a transactional snapshot or proof of RLS, search behavior, or performance.",
  ];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    for (const result of await verifyCataloguePagination(validateConfiguration(process.env))) console.log(result);
  } catch {
    console.error("Catalogue pagination verification FAILED. Check stable synthetic fixtures, schema, and configuration. No response data logged.");
    process.exitCode = 1;
  }
}