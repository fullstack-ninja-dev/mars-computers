import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, Search } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { categories } from "@/lib/catalogue";
import { catalogueMode, listPublicProducts } from "@/lib/catalogue-repository";

export const metadata: Metadata = { title: "Explore parts" };

type Query = { q?: string | string[]; category?: string | string[]; page?: string | string[] };
const single = (value: string | string[] | undefined) => typeof value === "string" ? value : "";

export default async function CataloguePage({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams;
  const query = single(params.q).slice(0, 120);
  const category = single(params.category);
  const requested = Number(single(params.page));
  const isDemo = catalogueMode() === "demo";
  const result = await listPublicProducts(query, category, requested);
  const pageUrl = (page: number) => {
    const values = new URLSearchParams({ page: String(page) });
    if (query) values.set("q", query);
    if (category) values.set("category", category);
    return `/catalogue?${values}`;
  };

  return (
    <section className="section">
      <p className="breadcrumb"><Link href="/">Home</Link> / Catalogue{category ? ` / ${category}` : ""}</p>
      <div className="catalogue-layout">
        <aside className="catalogue-sidebar" aria-label="Browse categories">
          <h2>Product categories</h2>
          <Link className={!category ? "active-category" : ""} href={query ? `/catalogue?q=${encodeURIComponent(query)}` : "/catalogue"} aria-current={!category ? "page" : undefined}>All products</Link>
          {categories.map(item => {
            const values = new URLSearchParams({ category: item });
            if (query) values.set("q", query);
            return <Link key={item} href={`/catalogue?${values}`} className={category === item ? "active-category" : ""} aria-current={category === item ? "page" : undefined}>{item}<ChevronRight className="inline-icon" size={16} aria-hidden="true" /></Link>;
          })}
          <div className="sidebar-note"><strong>Dealer pricing</strong><p>Prices are private. Staff approval and store permission are required.</p><Link className="text-link" href="/dealer/login">About dealer access <ArrowRight className="inline-icon" size={16} aria-hidden="true" /></Link></div>
        </aside>
        <div className="catalogue-results">
      <p className="eyebrow accent">THE COMPONENT COLLECTION</p>
      <h1 className="page-title">{category || "All products"}</h1>
      <p className="muted">{isDemo ? "Browse 1,200 synthetic demo records." : "Browse published store products. Confirm availability with staff."} Prices are not included in public catalogue data.</p>
      <form className="filters" action="/catalogue">
        <div><label htmlFor="search">Search name or model</label><input id="search" name="q" defaultValue={query} maxLength={120} placeholder="Search components…" type="search" /></div>
        <div><label htmlFor="category">Category</label><select id="category" name="category" defaultValue={category}><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></div>
        <button className="button" type="submit"><Search size={16} aria-hidden="true" />Search</button>
        <Link className="text-link" href="/catalogue">Reset</Link>
      </form>
      <div className="section-heading"><p>{result.total.toLocaleString("en-IN")} {isDemo ? "demo parts" : "parts & peripherals"}</p><p className="muted">Page {result.page} of {result.pages}</p></div>
      {result.total ? (
        <div className="product-grid">{result.products.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
      ) : (
        <div className="notice"><h2>No matching parts</h2><p>Try another search or clear your category filter.</p><Link className="text-link" href="/catalogue">Reset filters</Link></div>
      )}
      <nav className="pagination" aria-label="Catalogue pagination">
        {result.page > 1 ? <Link className="button button-outline" href={pageUrl(result.page - 1)}><ArrowLeft size={16} aria-hidden="true" />Previous</Link> : <span />}
        <span>Page {result.page} / {result.pages}</span>
        {result.page < result.pages ? <Link className="button button-outline" href={pageUrl(result.page + 1)}>Next <ArrowRight size={16} aria-hidden="true" /></Link> : <span />}
      </nav>
        </div>
      </div>
    </section>
  );
}