import "./marketplace-polish.css";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./brand";
import { MarketplaceViewer } from "./marketplace-viewer";
import { PublicNavbar } from "./public-navbar";
export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>Your campus community marketplace for everyday student finds.</p>
        </div>
        <div>
          <strong>Marketplace</strong>
          <Link href="/products">Browse products</Link>
          <Link href="/vendors">Student vendors</Link>
        </div>
        <div>
          <strong>Support</strong>
          <Link href="/help">Help centre</Link>
          <Link href="/help/safety">Community safety</Link>
        </div>
        <div>
          <strong>Workspace</strong>
          <Link href="/account">Buyer dashboard</Link>
          <Link href="/vendor/dashboard">Vendor dashboard</Link>
          <Link href="/admin">Admin dashboard</Link>
        </div>
      </div>
      <div className="container footer-end">© CampusMart · University marketplace</div>
    </footer>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <MarketplaceViewer><div className="marketplace-ui">
      <PublicNavbar />
      <main>{children}</main>
      <Footer />
    </div></MarketplaceViewer>
  );
}