"use client";

import Link from "next/link";
import { ArrowUpRight, ShieldCheck, ShoppingCart } from "lucide-react";
import { Logo } from "./brand";
import { ActiveLink, MobileNav, SearchBar } from "./widgets";
import { LogoutButton } from "./logout-button";
import { useMarketplaceViewer } from "./marketplace-viewer";

export function PublicNavbar() {
  const { authenticated, role, cartCount } = useMarketplaceViewer();
  const workspace = role === "ADMIN" ? "/admin" : role === "VENDOR" ? "/vendor/dashboard" : "/account";
  return <>
    <div className="announcement">
      <span><ShieldCheck size={14} /> A marketplace built for your campus</span>
      <Link href="/help">Visit help centre <ArrowUpRight size={13} /></Link>
    </div>
    <header className="navbar">
      <div className="nav-inner">
        <Logo /><SearchBar />
        <nav className="desktop-nav" aria-label="Main navigation">
          <ActiveLink href="/products">Explore</ActiveLink><ActiveLink href="/vendors">Vendors</ActiveLink>
        </nav>
        <div className="nav-actions">
          {role === "BUYER" && <Link href="/cart" className="cart-link" aria-label="Shopping cart">
            <ShoppingCart size={18} /> Cart {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </Link>}
          {authenticated ? <><Link href={workspace}>Dashboard</Link><LogoutButton /></> :
            <><Link href="/login">Log in</Link><Link className="button" href="/register">Join CampusMart</Link></>}
        </div>
        <MobileNav authenticated={authenticated} role={role ?? undefined} cartCount={cartCount} />
      </div>
      <div className="mobile-search"><SearchBar /></div>
    </header>
  </>;
}
