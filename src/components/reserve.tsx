"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { QuantitySelector } from "./widgets";
import { addToCart } from "@/app/(workspace)/account/cart-actions";

export function ReserveButton({
  productId,
  available,
  max,
  authenticated,
}: {
  productId: string;
  available: boolean;
  max: number;
  authenticated: boolean;
}) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleAdd() {
    if (!authenticated) {
      const next = window.location.pathname + window.location.search;
      window.location.href = "/login?callbackUrl=" + encodeURIComponent(next);
      return;
    }

    startTransition(async () => {
      const result = await addToCart(productId, quantity);
      setMessage(result.message);
      if (result.success) {
        window.dispatchEvent(new Event("campusmart-cart"));
        router.refresh();
      }
    });
  }

  return (
    <>
      <QuantitySelector max={Math.max(1, max)} value={quantity} onChange={setQuantity} />
      <button
        type="button"
        className="button"
        disabled={!available || pending || max < 1}
        onClick={handleAdd}
      >
        {pending ? "Adding..." : "Add to cart"}
      </button>
      {message && (
        <p role="status" aria-live="polite">
          {message}{" "}
          {message === "Added to cart." && (
            <a className="text-link" href="/cart">
              View cart
            </a>
          )}
        </p>
      )}
    </>
  );
}
