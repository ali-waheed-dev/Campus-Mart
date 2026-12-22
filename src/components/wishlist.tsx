import Link from "next/link";
import { auth } from "@/auth";
import { database } from "@/lib/db";
import { ProductGrid, EmptyState } from "./ui";
import { WishlistButton } from "./wishlist-button";
import type { Product } from "@/lib/data";

export function SavedProducts({ products }: { products: Product[] }) {
  return products.length ? (
    <ProductGrid items={products} />
  ) : (
    <EmptyState title="Your wishlist is empty">
      <p>Save finds with the heart on any listing.</p>
      <Link className="button" href="/products">
        Explore products
      </Link>
    </EmptyState>
  );
}

export async function SavedButton({ id }: { id: string }) {
  const session = await auth();
  const authenticated =
    session?.user?.role === "BUYER" && Boolean(session.user.id);

  let initialSaved = false;
  if (authenticated && session.user.id) {
    const item = await database().wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: session.user.id,
          productId: id,
        },
      },
      select: { productId: true },
    });
    initialSaved = Boolean(item);
  }

  return (
    <WishlistButton
      id={id}
      authenticated={authenticated}
      initialSaved={initialSaved}
    />
  );
}