import "server-only";

import { cache } from "react";
import { demoProducts, PAGE_SIZE, searchCatalogue } from "./catalogue";
import { mapPublicProduct, normalizePage, normalizeSearch, publicProductColumns } from "./catalogue-data";
import { createSupabaseServerClient } from "./supabase/server";

export function catalogueMode(): "demo" | "supabase" {
  const mode = process.env.CATALOGUE_SOURCE ?? "demo";
  if (mode !== "demo" && mode !== "supabase") {
    throw new Error("CATALOGUE_SOURCE must be demo or supabase.");
  }
  return mode;
}

export async function listPublicProducts(query: string, category: string, requestedPage: number) {
  const pageRequest = normalizePage(requestedPage);
  const term = normalizeSearch(query);
  if (catalogueMode() === "demo") {
    return searchCatalogue(term, category, pageRequest);
  }

  const client = await createSupabaseServerClient();
  const filteredQuery = () => {
    let request = client.from("products")
      .select(publicProductColumns, { count: "exact" })
      .eq("status", "published");
    if (category) request = request.eq("categories.name", category);
    if (term) request = request.textSearch("search_document", term, {
      config: "simple",
      type: "plain",
    });
    return request.order("name").order("slug");
  };

  const first = await filteredQuery().range(
    (pageRequest - 1) * PAGE_SIZE,
    pageRequest * PAGE_SIZE - 1,
  );
  if (first.error) throw new Error("Catalogue database request failed.");
  const total = first.count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pageRequest, pages);
  const response = page === pageRequest
    ? first
    : await filteredQuery().range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (response.error) throw new Error("Catalogue database request failed.");

  return { products: (response.data ?? []).map(mapPublicProduct), total, pages, page };
}

// React cache deduplicates metadata/page reads within a render, not across users.
export const getPublicProduct = cache(async (slug: string) => {
  if (catalogueMode() === "demo") {
    return demoProducts.find((product) => product.slug === slug) ?? null;
  }
  const client = await createSupabaseServerClient();
  const { data, error } = await client.from("products")
    .select(publicProductColumns)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("Product database request failed.");
  return data ? mapPublicProduct(data) : null;
});