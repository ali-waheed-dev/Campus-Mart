"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleWishlist } from "@/app/(workspace)/account/wishlist-actions";

export function WishlistButton({
  id,
  compact = false,
  initialSaved = false,
  authenticated = false,
}: {
  id: string;
  compact?: boolean;
  initialSaved?: boolean;
  authenticated?: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();

  function handleToggle() {
    if (!authenticated) {
      const next = window.location.pathname + window.location.search;
      window.location.href = "/login?callbackUrl=" + encodeURIComponent(next);
      return;
    }

    startTransition(async () => {
      const result = await toggleWishlist(id);

      if (result.success) {
        setSaved(Boolean(result.saved));
        window.dispatchEvent(new Event("campusmart-wishlist"));
      } else {
        window.alert(result.message);
      }
    });
  }

  return (
    <button
      type="button"
      className={compact ? "heart-button" : "outline-button"}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={saved}
      disabled={pending}
      onClick={handleToggle}
    >
      <Heart size={19} fill={saved ? "currentColor" : "none"} />
      {!compact && (saved ? "Saved" : "Wishlist")}
    </button>
  );
}