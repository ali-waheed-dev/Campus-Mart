"use client";
import { useState } from "react";
import { Minus, Plus, Menu, X, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type Category } from "@/lib/data";
export function QuantitySelector({max,value,onChange}:{max:number;value:number;onChange:(n:number)=>void}){return <div className="quantity"><button type="button" aria-label="Decrease quantity" disabled={value<=1} onClick={()=>onChange(value-1)}><Minus size={16}/></button><span>{value}</span><button type="button" aria-label="Increase quantity" disabled={value>=max} onClick={()=>onChange(value+1)}><Plus size={16}/></button></div>}
export function ActiveLink({href,children}:{href:string;children:React.ReactNode}){const path=usePathname();return <Link href={href} className={path===href?"active":""} aria-current={path===href?"page":undefined}>{children}</Link>}
export function SearchBar(){const router=useRouter();return <form className="search-bar" onSubmit={e=>{e.preventDefault();const q=new FormData(e.currentTarget).get("q");router.push("/products?q="+encodeURIComponent(String(q||"")))}}><Search size={19}/><input name="q" placeholder="Search books, tech, and more..." aria-label="Search marketplace"/><button aria-label="Submit search"><Search size={17}/></button></form>}
export function MobileNav({
  authenticated = false,
  role,
  cartCount = 0,
}: {
  authenticated?: boolean;
  role?: string;
  cartCount?: number;
}) {
  const [open, setOpen] = useState(false);
  const workspace =
    role === "ADMIN" ? "/admin" : role === "VENDOR" ? "/vendor/dashboard" : "/account";
  const links = authenticated
    ? [
        ["Products", "/products"],
        ["Vendors", "/vendors"],
        ...(role === "BUYER" ? [["Cart", "/cart"]] : []),
        ["Dashboard", workspace],
        ["Help", "/help"],
      ]
    : [
        ["Products", "/products"],
        ["Categories", "/categories/books"],
        ["Vendors", "/vendors"],
        ["Help", "/help"],
        ["Log in", "/login"],
        ["Register", "/register"],
      ];

  return (
    <div className="mobile-nav">
      <button type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <div className="mobile-menu">
          {links.map(([name, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}>
              {name}
              {name === "Cart" && cartCount > 0 ? ` (${cartCount})` : ""}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
export function FilterSidebar({category,categories}:{category?:string;categories:Category[]}){const params=useSearchParams();const router=useRouter();const [open,setOpen]=useState(false);
 function update(key:string,value:string){const p=new URLSearchParams(params.toString());if(category)p.set("category",category);if(value)p.set(key,value);else p.delete(key);p.delete("page");router.push("/products?"+p.toString())}
 const content=<><h3>Filters</h3><label>Category<select value={category||params.get("category")||""} onChange={e=>update("category",e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const p=new URLSearchParams(params.toString());if(category)p.set("category",category);for(const k of ["min","max","available"]){const v=String(f.get(k)||"");if(v)p.set(k,v);else p.delete(k)}p.delete("page");router.push("/products?"+p.toString());setOpen(false)}}><label>Minimum price<input name="min" type="number" min="0" defaultValue={params.get("min")||""} placeholder="Rs. 0"/></label><label>Maximum price<input name="max" type="number" min="0" defaultValue={params.get("max")||""} placeholder="No limit"/></label><label><span>Availability</span><select name="available" defaultValue={params.get("available")||""}><option value="">All listings</option><option value="1">In stock</option></select></label><button className="button">Apply filters</button></form><Link href="/products" onClick={()=>setOpen(false)}>Clear filters</Link></>;
 return <><aside className="filter-panel desktop-filter">{content}</aside><div className="mobile-filter"><button className="outline-button" onClick={()=>setOpen(true)}><SlidersHorizontal size={17}/> Filters</button>{open&&<div className="drawer-overlay" onClick={()=>setOpen(false)}><aside className="filter-panel drawer" onClick={e=>e.stopPropagation()}><button aria-label="Close filters" onClick={()=>setOpen(false)}><X/></button>{content}</aside></div>}</div></>
}
export function SortControl({category}:{category?:string}){const p=useSearchParams();const router=useRouter();return <label className="sort">Sort <select value={p.get("sort")||"newest"} onChange={e=>{const q=new URLSearchParams(p.toString());if(category)q.set("category",category);q.set("sort",e.target.value);q.delete("page");router.push("/products?"+q.toString())}}><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="rating">Most reviewed</option></select></label>}

