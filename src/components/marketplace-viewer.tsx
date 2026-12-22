"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { getMarketplaceViewer } from "@/lib/marketplace-viewer-actions";
import { WishlistButton } from "./wishlist-button";
import { ReserveButton } from "./reserve";

type Viewer = Awaited<ReturnType<typeof getMarketplaceViewer>>;
const ViewerContext = createContext<(Viewer & { ready: boolean })>({
  authenticated: false, role: null, cartCount: 0, savedIds: [], ready: false
});

export function MarketplaceViewer({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [viewer, setViewer] = useState<Viewer & { ready: boolean }>({
    authenticated: false, role: null, cartCount: 0, savedIds: [], ready: false
  });
  useEffect(() => {
    let active = true;
    let request = 0;
    async function refresh() {
      const current = ++request;
      try {
        const data = await getMarketplaceViewer();
        if (active && current === request) setViewer({ ...data, ready: true });
      } catch {
        if (active && current === request) {
          setViewer({ authenticated: false, role: null, cartCount: 0, savedIds: [], ready: true });
        }
      }
    }
    void refresh();
    window.addEventListener("campusmart-wishlist", refresh);
    window.addEventListener("campusmart-cart", refresh);
    return () => {
      active = false;
      window.removeEventListener("campusmart-wishlist", refresh);
      window.removeEventListener("campusmart-cart", refresh);
    };
  }, [pathname]);
  return <ViewerContext.Provider value={viewer}>{children}</ViewerContext.Provider>;
}

export function useMarketplaceViewer() {
  return useContext(ViewerContext);
}

export function PublicWishlistButton({ id, compact = false }: { id: string; compact?: boolean }) {
  const viewer = useMarketplaceViewer();
  const authenticated = viewer.role === "BUYER";
  const saved = viewer.savedIds.includes(id);
  if (!viewer.ready) return <span className={compact ? "heart-button" : "outline-button"} aria-hidden="true" />;
  return <WishlistButton key={id + ":" + authenticated + ":" + saved} id={id}
    compact={compact} authenticated={authenticated} initialSaved={saved} />;
}

export function PublicReserveButton({ productId, stock }: { productId: string; stock: number }) {
  const viewer = useMarketplaceViewer();
  if (!viewer.ready) return <button className="button" disabled>Loading…</button>;
  return <ReserveButton productId={productId} available={stock > 0} max={stock}
    authenticated={viewer.authenticated} />;
}
