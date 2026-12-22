"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PackageOpen } from "lucide-react";
import type { Category, Product } from "@/lib/data";
import { PublicProductGrid } from "./product-card";
import { FilterSidebar, SortControl } from "./widgets";

type Result = { items: Product[]; total: number; page: number; pages: number };

export function CatalogueResults({ categories, category, initial }: {
  categories: Category[]; category?: string; initial: Result;
}) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = params.toString();
  const key = (category || "") + "?" + query;
  const [loaded, setLoaded] = useState<{ key: string; result?: Result; error?: boolean }>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const search = new URLSearchParams(query);
    if (category) search.set("path", category);
    fetch("/api/products?" + search, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error("Catalogue unavailable"); return response.json(); })
      .then((result: Result) => setLoaded({ key, result }))
      .catch(() => { if (!controller.signal.aborted) setLoaded({ key, error: true }); });
    return () => controller.abort();
  }, [category, query, key, retry]);
  const result = !query ? initial : loaded?.key === key ? loaded.result : undefined;
  const error = Boolean(query && loaded?.key === key && loaded.error);
  function pageHref(page: number) {
    const p = new URLSearchParams(query);
    p.set("page", String(page));
    return pathname + "?" + p;
  }
  const numbers = result ? Array.from(new Set([1, result.page - 1, result.page, result.page + 1, result.pages]))
    .filter(n => n >= 1 && n <= result.pages).sort((a, b) => a - b) : [];
  return <div className="catalogue">
    <FilterSidebar category={category} categories={categories}/>
    <div>
      <div className="catalogue-tools">
        <form className="catalogue-search" onSubmit={event => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const p = new URLSearchParams();
          const q = String(data.get("q") || "").trim();
          if (q) p.set("q", q);
          if (category) p.set("category", category);
          router.push("/products" + (p.size ? "?" + p : ""));
        }}>
          <input key={params.get("q") || ""} className="field" name="q" defaultValue={params.get("q") || ""}
            placeholder="Search products" aria-label="Search products"/>
          <button className="button">Search</button>
        </form>
        <SortControl category={category}/>
      </div>
      {error ? <div className="empty" role="alert"><h3>Catalogue unavailable</h3>
        <button className="outline-button" onClick={() => { setLoaded(undefined); setRetry(n => n + 1); }}>Try again</button></div> :
        !result ? <div className="skeleton-grid" aria-label="Loading listings">{[1, 2, 3].map(n => <div className="skeleton" key={n}/>)}</div> : <>
          <p style={{ marginBottom: 14 }}>{result.total} listings</p>
          {result.items.length ? <PublicProductGrid items={result.items}/> :
            <div className="empty"><PackageOpen size={32}/><h3>No matching listings</h3>
              <p>Try a different search or clear your filters.</p><Link className="text-link" href="/products">Browse all products</Link></div>}
          <nav className="pagination" aria-label="Pagination">{numbers.map(n =>
            <Link key={n} aria-current={n === result.page ? "page" : undefined} className={n === result.page ? "active" : ""}
              href={pageHref(n)}>{n}</Link>)}</nav>
        </>}
    </div>
  </div>;
}
