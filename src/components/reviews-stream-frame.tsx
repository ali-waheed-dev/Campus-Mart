"use client";

import { useRef } from "react";

export function ReviewsStreamFrame({ productId }: { productId: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  return <iframe ref={frame} title="Product reviews" loading="lazy"
    src={"/products/" + encodeURIComponent(productId) + "/reviews"}
    style={{ width: "100%", minHeight: 220, border: 0, display: "block" }}
    onLoad={() => {
      const element = frame.current;
      const body = element?.contentDocument?.body;
      if (element && body) element.style.height = Math.max(220, body.scrollHeight + 16) + "px";
    }}/>;
}
