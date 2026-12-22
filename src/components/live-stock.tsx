"use client";

import { useEffect, useState } from "react";

export function LiveStock({ productId, initialStock }: { productId: string; initialStock: number }) {
  const [stock, setStock] = useState<number | null>(initialStock);
  const [state, setState] = useState<"loading" | "ready" | "unavailable" | "error">("loading");
  useEffect(() => {
    let active = true;
    let controller: AbortController | undefined;
    async function refresh() {
      if (document.visibilityState === "hidden" || controller) return;
      controller = new AbortController();
      try {
        const response = await fetch("/api/products/" + encodeURIComponent(productId) + "/stock", {
          cache: "no-store", signal: controller.signal
        });
        if (response.status === 404) {
          if (active) { setStock(null); setState("unavailable"); }
          return;
        }
        if (!response.ok) throw new Error("Stock unavailable");
        const data: { stock: number } = await response.json();
        if (active && Number.isInteger(data.stock) && data.stock >= 0) {
          setStock(data.stock); setState("ready");
        } else if (active) setState("error");
      } catch {
        if (active) setState("error");
      } finally { controller = undefined; }
    }
    void refresh();
    const timer = window.setInterval(refresh, 20000);
    const onVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false; window.clearInterval(timer); controller?.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [productId]);
  return <p role="status" className={stock && state !== "unavailable" ? "stock" : "muted"}>
    {state === "unavailable" ? "Listing unavailable" :
      state === "error" ? "Live stock temporarily unavailable" :
      state === "loading" ? "Checking stock…" : stock ? "In stock · " + stock + " available" : "Sold out"}
  </p>;
}
