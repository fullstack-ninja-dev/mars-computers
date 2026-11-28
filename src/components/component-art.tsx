import Image from "next/image";
import { productPhotos } from "@/lib/product-photos";

export function ComponentArt({ category, className = "", representative = true }: { category: string; className?: string; representative?: boolean }) {
  const photo = representative ? productPhotos[category] : undefined;
  if (!photo) return <span className={`component-art photo-pending ${className}`}>Photo pending</span>;
  return (
    <Image className={`component-art product-photo ${className}`}
      src={photo.src} alt={`Representative ${category.toLowerCase()} photo: ${photo.subject}; not the listed demo model`}
      width={960} height={720} sizes="(max-width: 480px) 45vw, (max-width: 1100px) 40vw, 480px" />
  );
}