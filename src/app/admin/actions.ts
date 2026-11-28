"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getStaffAccess } from "@/lib/staff-access";
import { productCreateInput, productEditInput } from "../../lib/product-edit";

const editInput = z.object({
  id: z.string().uuid(),
  updated_at: z.string().max(64).datetime({ offset: true }),
  status: z.enum(["draft", "published", "archived"]),
  availability: z.enum(["in_stock", "limited_stock", "out_of_stock", "enquire"]),
  confirmed: z.literal("yes"),
});

export async function createDraftProduct(formData: FormData) {
  const access = await getStaffAccess();
  if (!access) redirect("/dealer/login");
  if (process.env.STAFF_WRITES_ENABLED !== "true") redirect("/admin?error=disabled");
  const parsed = productCreateInput.safeParse(Object.fromEntries([
    "slug", "sku", "category_id", "name", "brand", "model", "description", "specifications", "confirmed",
  ].map(key => [key, formData.get(key)])));
  if (!parsed.success) redirect("/admin?error=invalid");
  let saved = false;
  try {
    const { confirmed, ...fields } = parsed.data;
    void confirmed;
    const result = await access.client.from("products")
      .insert({ ...fields, status: "draft", availability: "enquire", featured: false })
      .select("id");
    saved = !result.error && result.data?.length === 1;
  } catch {
    // Never expose submitted fields or provider diagnostics.
  }
  if (saved) redirect("/admin?message=created");
  redirect("/admin?error=failed");
}

export async function updateProductDetails(formData: FormData) {
  const access = await getStaffAccess();
  if (!access) redirect("/dealer/login");
  if (process.env.STAFF_WRITES_ENABLED !== "true") redirect("/admin?error=disabled");
  const parsed = productEditInput.safeParse(Object.fromEntries([
    "id", "updated_at", "name", "brand", "model", "description", "specifications", "confirmed",
  ].map(key => [key, formData.get(key)])));
  if (!parsed.success) redirect("/admin?error=invalid");
  let outcome = "failed";
  try {
    const { id, updated_at, confirmed, ...fields } = parsed.data;
    void confirmed;
    const result = await access.client.from("products").update(fields)
      .eq("id", id).eq("updated_at", updated_at).select("id");
    if (!result.error) outcome = result.data?.length === 1 ? "saved" : "conflict";
  } catch {
    // Do not log public fields: staff could accidentally enter sensitive data.
  }
  if (outcome === "saved") redirect("/admin?message=saved");
  redirect(`/admin?error=${outcome}`);
}

export async function updateProductStatus(formData: FormData) {
  const access = await getStaffAccess();
  if (!access) redirect("/dealer/login");
  if (process.env.STAFF_WRITES_ENABLED !== "true") redirect("/admin?error=disabled");
  const parsed = editInput.safeParse({
    id: formData.get("id"),
    updated_at: formData.get("updated_at"),
    status: formData.get("status"),
    availability: formData.get("availability"),
    confirmed: formData.get("confirmed"),
  });
  if (!parsed.success) redirect("/admin?error=invalid");

  let outcome = "failed";
  try {
    const { id, updated_at, status, availability } = parsed.data;
    // User-session RLS rechecks current permissions. Matching the old timestamp
    // makes this atomic update fail if a concurrent edit already changed the row.
    const result = await access.client.from("products")
      .update({ status, availability })
      .eq("id", id).eq("updated_at", updated_at)
      .select("id");
    if (!result.error) outcome = result.data?.length === 1 ? "saved" : "conflict";
  } catch {
    // No provider details or submitted data are exposed.
  }
  if (outcome === "saved") redirect("/admin?message=saved");
  redirect(`/admin?error=${outcome}`);
}