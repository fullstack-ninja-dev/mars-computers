import { z } from "zod";

const specifications = z.string().max(20000).transform((text, context) => {
  try {
    const value: unknown = JSON.parse(text);
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    const entries = Object.entries(value);
    if (entries.length > 50 || entries.some(([key, item]) =>
      !key.trim() || key.length > 100 || ["__proto__", "constructor", "prototype"].includes(key)
      || typeof item !== "string" || item.length > 1000)) throw new Error();
    return value as Record<string, string>;
  } catch {
    context.addIssue({ code: "custom", message: "Use a JSON object with at most 50 string specifications." });
    return z.NEVER;
  }
});

export const productEditInput = z.object({
  id: z.string().uuid(),
  updated_at: z.string().max(64).datetime({ offset: true }),
  name: z.string().trim().min(1).max(200),
  brand: z.string().trim().max(100),
  model: z.string().trim().max(100),
  description: z.string().trim().max(10000),
  specifications,
  confirmed: z.literal("yes"),
});

export const productCreateInput = productEditInput.omit({ id: true, updated_at: true }).extend({
  slug: z.string().max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  sku: z.string().max(100).regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/),
  category_id: z.string().uuid(),
});