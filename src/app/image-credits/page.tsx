import type { Metadata } from "next";
import { productPhotos } from "@/lib/product-photos";

export const metadata: Metadata = { title: "Product photo credits" };

export default function ImageCreditsPage() {
  return (
    <section className="section narrow">
      <h1 className="page-title">Product photo credits</h1>
      <p>These real photographs illustrate product categories. They do not depict the exact synthetic demo models, verify specifications, or indicate stock or manufacturer endorsement.</p>
      <p>Photos are sourced from Wikimedia Commons and stored locally. Some are Commons-generated resized previews or format conversions; the site scales them to fit without cropping. Each photograph remains under its original licence, linked below.</p>
      {Object.entries(productPhotos).map(([category, photo]) => (
        <article className="notice" key={category}>
          <h2>{category}</h2>
          <p>{photo.subject} — {photo.author}</p>
          <p><a className="text-link" href={photo.source}>Original photograph and attribution</a> · <a className="text-link" href={photo.licenseUrl}>{photo.license}</a></p>
        </article>
      ))}
    </section>
  );
}