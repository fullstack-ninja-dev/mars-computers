import { ReferenceStorefront } from "@/components/reference-storefront";
import { catalogueMode, listPublicProducts } from "@/lib/catalogue-repository";

export default async function HomePage() {
  const isDemo = catalogueMode() === "demo";
  const { products } = await listPublicProducts("", "", 1);
  return <ReferenceStorefront products={products} isDemo={isDemo} />;
}