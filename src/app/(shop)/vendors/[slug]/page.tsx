import { notFound } from "next/navigation";
import Link from "next/link";
import { cachedPublicVendor, cachedPublicProducts } from "@/lib/public-marketplace-cache";
import { Breadcrumbs, SectionHeading, EmptyState } from "@/components/ui";
import { PublicProductGrid } from "@/components/product-card";

export const revalidate = 60;
export async function generateStaticParams() { return []; }

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vendor = await cachedPublicVendor(slug);
  if (!vendor) notFound();
  const products = await cachedPublicProducts({ vendor: slug, size: 12 });
  return <div className="container page">
    <Breadcrumbs items={[{ label: "Vendors", href: "/vendors" }, { label: vendor.name }]}/>
    <div className="vendor-cover"><span className="avatar" style={{ background: vendor.color }}>{vendor.initials}</span>
      <div><div className="eyebrow">STUDENT STOREFRONT</div><h1 style={{ fontSize: 38 }}>{vendor.name}</h1><p>{vendor.specialty}</p></div></div>
    <div className="panel"><h3>About the store</h3><p>{vendor.bio}</p></div>
    <section className="section"><SectionHeading title="Store catalogue" href={"/products?vendor=" + encodeURIComponent(slug)} link="All listings"/>
      {products.items.length ? <PublicProductGrid items={products.items}/> : <EmptyState title="No published listings"><p>Check back for new finds.</p></EmptyState>}
    </section><Link className="text-link" href="/vendors">Back to vendors</Link>
  </div>;
}
