import { z } from "zod";
import type { PublicProduct } from "./catalogue";

export const publicProductColumns =
  "slug,name,model,description,specifications,availability,categories!inner(name)";

const rowSchema = z.object({
  slug: z.string(),
  name: z.string(),
  model: z.string(),
  description: z.string(),
  specifications: z.record(z.string(), z.unknown()),
  availability: z.enum(["in_stock", "limited_stock", "out_of_stock", "enquire"]),
  categories: z.object({ name: z.string() }),
});

const availability = {
  in_stock: "In stock",
  limited_stock: "Limited stock",
  out_of_stock: "Out of stock",
  enquire: "Enquire",
} as const;

// Explicit mapping strips extra fields, including any accidentally supplied price.
export function mapPublicProduct(input: unknown): PublicProduct {
  const row = rowSchema.parse(input);
  return {
    slug: row.slug,
    name: row.name,
    model: row.model,
    category: row.categories.name,
    description: row.description,
    availability: availability[row.availability],
    isDemo: false,
    specifications: Object.fromEntries(
      Object.entries(row.specifications).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    ),
  };
}

export function normalizePage(value: number) {
  return Number.isSafeInteger(value) && value > 0 ? value : 1;
}

export function normalizeSearch(value: string) {
  // Use full-text search rather than interpolating a PostgREST .or() expression.
  return value.trim().slice(0, 120);
}