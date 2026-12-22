import Link from "next/link";
import { getPublicVendorPage } from "@/lib/marketplace";
import { Breadcrumbs, VendorCard, EmptyState } from "@/components/ui";
import type { Query } from "@/components/catalogue";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 200) : "";
  const requestedPage = typeof query.page === "string" ? Number(query.page) : 1;
  const result = await getPublicVendorPage(q, Number.isFinite(requestedPage) ? requestedPage : 1);
  const numbers = Array.from(new Set([1, result.page - 1, result.page, result.page + 1, result.pages]))
    .filter(n => n >= 1 && n <= result.pages).sort((a, b) => a - b);
  function pageHref(page: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("page", String(page));
    return "/vendors?" + params.toString();
  }
  return <div className="container page">
    <Breadcrumbs items={[{ label: "Vendors" }]}/>
    <div className="page-title"><div className="eyebrow">CAMPUS COMMUNITY</div><h1>Student vendors</h1><p>Meet the people behind the listings.</p></div>
    <form action="/vendors" className="catalogue-tools">
      <input className="field" style={{ maxWidth: 320 }} name="q" placeholder="Search vendors" aria-label="Search vendors" defaultValue={q}/>
      <button className="button">Search</button>
    </form>
    <h2 style={{ margin: "24px 0" }}>Campus storefronts</h2>
    <p>{result.total} storefronts</p>
    {result.items.length ? <div className="vendor-grid">{result.items.map(v => <VendorCard key={v.slug} vendor={v}/>)}</div>
      : <EmptyState title="No vendors found"><p>Try another search.</p></EmptyState>}
    {result.pages > 1 && <nav className="pagination" aria-label="Vendor pagination">
      {numbers.map(n => <Link key={n} aria-current={n === result.page ? "page" : undefined}
        className={n === result.page ? "active" : ""} href={pageHref(n)}>{n}</Link>)}
    </nav>}
  </div>;
}