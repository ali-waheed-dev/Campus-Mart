import { ProductCard, RatingDisplay } from "./product-card";
import { auth } from "@/auth";
import { database } from "@/lib/db";

import Link from "next/link";
import { ChevronRight, ArrowRight, PackageOpen } from "lucide-react";
import { type ReactNode } from "react";
import { type Product, type Vendor, type Category } from "@/lib/data";
import { CategoryIcon } from "./icons";

export { Logo } from "./brand";
export { PriceDisplay, RatingDisplay } from "./product-card";
export function Breadcrumbs({items}:{items:{label:string;href?:string}[]}){return <nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/">Home</Link>{items.map((x,i)=><span key={i}><ChevronRight size={14}/>{x.href?<Link href={x.href}>{x.label}</Link>:<span aria-current="page">{x.label}</span>}</span>)}</nav>}
export async function ProductGrid({ items }: { items: Product[] }) {
  const session = await auth();
  const authenticated =
    session?.user?.role === "BUYER" && Boolean(session.user.id);

  const savedIds = authenticated && items.length
    ? await database().wishlistItem.findMany({
        where: {
          userId: session!.user!.id,
          productId: { in: items.map((item) => item.id) },
        },
        select: { productId: true },
      })
    : [];

  const savedSet = new Set(savedIds.map((item) => item.productId));

  return (
    <div className="product-grid">
      {items.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          authenticated={authenticated}
          initialSaved={savedSet.has(p.id)}
        />
      ))}
    </div>
  );
}
export function CategoryCard({category:c}:{category:Category}){return <Link className="category-card" href={'/categories/'+c.slug}><span className="category-icon"><CategoryIcon name={c.icon}/></span><span>{c.name}</span><ChevronRight size={16}/></Link>}
export function VendorCard({vendor:v}:{vendor:Vendor}){return <Link className="vendor-card" href={'/vendors/'+v.slug}><span className="avatar" style={{background:v.color}}>{v.initials}</span><div><strong>{v.name}</strong><p>{v.specialty}</p><RatingDisplay rating={v.rating}/></div><ArrowRight size={18}/></Link>}
export function SectionHeading({eyebrow,title,href,link}:{eyebrow?:string;title:string;href?:string;link?:string}){return <div className="section-heading"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2></div>{href&&<Link className="text-link" href={href}>{link||"View all"} <ArrowRight size={16}/></Link>}</div>}
export function EmptyState({title,children}:{title:string;children:ReactNode}){return <div className="empty"><PackageOpen size={32}/><h3>{title}</h3><div>{children}</div></div>}
export function ErrorState({reset}:{reset:()=>void}){return <div className="empty"><h2>Something went wrong</h2><p>Please try loading this page again.</p><button className="button" onClick={reset}>Try again</button></div>}
export function LoadingSkeleton(){return <div className="skeleton-grid" aria-label="Loading">{[1,2,3,4].map(n=><div className="skeleton" key={n}/>)}</div>}


