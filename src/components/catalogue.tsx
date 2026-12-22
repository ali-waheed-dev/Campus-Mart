import { Suspense } from "react";
import { cachedPublicCategories, cachedPublicProducts } from "@/lib/public-marketplace-cache";
import { Breadcrumbs } from "./ui";
import { CatalogueResults } from "./catalogue-results";
import { PublicProductGrid } from "./product-card";
export type { Query } from "@/lib/catalogue-query";

export async function Catalogue({ category, heading }: { category?: string; heading?: string }) {
  const [categories, initial] = await Promise.all([
    cachedPublicCategories(), cachedPublicProducts({ category })
  ]);
  const title = heading || "Product catalogue";
  return <div className="container page">
    <Breadcrumbs items={[{ label: category ? "Categories" : "Marketplace", href: "/products" }, { label: title }]}/>
    <div className="page-title"><div className="eyebrow">CAMPUS MARKETPLACE</div><h1>{title}</h1>
      <p>Discover useful finds from your campus community.</p></div>
    <Suspense fallback={<div className="catalogue"><aside className="filter-panel"><h3>Filters</h3><p>Use filters to refine results.</p></aside><div><p>{initial.total} listings</p><PublicProductGrid items={initial.items}/></div></div>}>
      <CatalogueResults categories={categories} category={category} initial={initial}/>
    </Suspense>
  </div>;
}
