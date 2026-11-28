"use client";

import { useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { PublicProduct } from "@/lib/catalogue";

const tabs = ["Featured Products", "Components", "Peripherals"] as const;
const peripherals = new Set(["Monitors", "Keyboards", "Mice", "Headsets"]);

export function FeaturedCollection({ products, isDemo }: { products: PublicProduct[]; isDemo: boolean }) {
  const [selected, setSelected] = useState<(typeof tabs)[number]>("Featured Products");
  const visible = products.filter(product => selected === "Featured Products" ||
    (selected === "Peripherals" ? peripherals.has(product.category) : !peripherals.has(product.category))
  ).slice(0, 8);

  return (
    <>
      <div className="collection-tabs" aria-label="Product collections">
        {tabs.map(tab => <button key={tab} type="button" className={selected === tab ? "selected" : ""} aria-pressed={selected === tab} onClick={() => setSelected(tab)}>{tab}</button>)}
      </div>
      <p className="collection-disclosure">{isDemo ? "Synthetic demo products · Not actual stock or offers" : "Catalogue preview · Confirm availability with staff"}</p>
      <div className="product-grid reference-product-grid">
        {visible.map(product => <ProductCard key={product.slug} product={product} />)}
      </div>
      {!visible.length && <p className="notice">No published products in this collection yet. <a className="text-link" href="/catalogue">Browse the catalogue</a>.</p>}
    </>
  );
}