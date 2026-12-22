import type { Prisma } from "@/generated/prisma/client";
import { database } from "./db";

const publicProduct: Prisma.ProductWhereInput = {
  status: "PUBLISHED",
  vendor: { status: "APPROVED" },
};

export async function getOrCreateCart(userId: string) {
  return database().cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export async function getBuyerCart(userId: string) {
  const cart = await database().cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: "asc" },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              priceCents: true,
              stock: true,
              status: true,
              vendor: { select: { name: true, slug: true, status: true } },
              images: {
                orderBy: { position: "asc" },
                take: 1,
                select: { url: true },
              },
            },
          },
        },
      },
    },
  });

  const items = (cart?.items ?? []).map((item) => {
    const available =
      item.product.status === "PUBLISHED" &&
      item.product.vendor.status === "APPROVED" &&
      item.product.stock > 0;
    const quantity = Math.min(item.quantity, Math.max(item.product.stock, 0));
    return {
      id: item.id,
      productId: item.productId,
      title: item.product.title,
      vendorName: item.product.vendor.name,
      vendorSlug: item.product.vendor.slug,
      priceCents: item.product.priceCents,
      stock: item.product.stock,
      quantity: item.quantity,
      lineCents: item.product.priceCents * item.quantity,
      image: item.product.images[0]?.url || "/images/book.jpg",
      available,
      exceedsStock: item.quantity > item.product.stock,
      effectiveQuantity: quantity,
    };
  });

  const totalCents = items
    .filter((item) => item.available)
    .reduce((sum, item) => sum + item.priceCents * item.quantity, 0);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    id: cart?.id ?? null,
    items,
    totalCents,
    itemCount,
    hasUnavailable: items.some((item) => !item.available || item.exceedsStock),
  };
}

export async function getCartItemCount(userId: string) {
  const cart = await database().cart.findUnique({
    where: { userId },
    select: {
      items: { select: { quantity: true } },
    },
  });

  return cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
}

export { publicProduct };
