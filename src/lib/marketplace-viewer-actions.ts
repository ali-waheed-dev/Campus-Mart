"use server";

import { auth } from "@/auth";
import { database } from "@/lib/db";
import { getCartItemCount } from "@/lib/cart";

export async function getMarketplaceViewer() {
  const session = await auth();
  const role = session?.user?.role ?? null;
  const id = session?.user?.id;
  if (!id || role !== "BUYER") {
    return { authenticated: Boolean(id), role, cartCount: 0, savedIds: [] as string[] };
  }
  const [cartCount, saved] = await Promise.all([
    getCartItemCount(id),
    database().wishlistItem.findMany({ where: { userId: id }, select: { productId: true } })
  ]);
  return { authenticated: true, role, cartCount, savedIds: saved.map(item => item.productId) };
}
