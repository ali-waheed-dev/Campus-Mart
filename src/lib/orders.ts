import type { OrderStatus, Prisma } from "@/generated/prisma/client";
import { database } from "./db";

const buyerOrderSelect = {
  id: true,
  status: true,
  totalCents: true,
  createdAt: true,
  updatedAt: true,
  items: {
    select: {
      id: true,
      quantity: true,
      unitPriceCents: true,
      product: {
        select: {
          id: true,
          title: true,
          vendor: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  },
} satisfies Prisma.OrderSelect;

export type BuyerOrder = Prisma.OrderGetPayload<{ select: typeof buyerOrderSelect }>;

export function orderVendorName(order: BuyerOrder) {
  const names = [...new Set(order.items.map((item) => item.product.vendor.name))];
  return names.join(", ");
}

export async function getBuyerOrders(userId: string) {
  return database().order.findMany({
    where: { buyerId: userId },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: buyerOrderSelect,
  });
}

export async function getBuyerOrder(userId: string, orderId: string) {
  return database().order.findFirst({
    where: { id: orderId, buyerId: userId },
    select: buyerOrderSelect,
  });
}

export async function getBuyerDashboardStats(userId: string) {
  const db = database();
  const [total, active, completed, wishlistCount, recent] = await Promise.all([
    db.order.count({ where: { buyerId: userId } }),
    db.order.count({
      where: { buyerId: userId, status: { in: ["RESERVED", "CONFIRMED"] } },
    }),
    db.order.count({ where: { buyerId: userId, status: "COMPLETED" } }),
    db.wishlistItem.count({ where: { userId } }),
    db.order.findMany({
      where: { buyerId: userId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: buyerOrderSelect,
    }),
  ]);

  return { total, active, completed, wishlistCount, recent };
}

export async function getVendorOrders(vendorId: string) {
  return database().order.findMany({
    where: { items: { some: { product: { vendorId } } } },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      ...buyerOrderSelect,
      buyer: { select: { name: true, email: true } },
    },
  });
}

export async function getVendorDashboardStats(vendorId: string) {
  const db = database();
  const [listings, orderCount, completed] = await Promise.all([
    db.product.count({ where: { vendorId } }),
    db.order.count({
      where: { items: { some: { product: { vendorId } } } },
    }),
    db.order.findMany({
      where: {
        status: "COMPLETED",
        items: { some: { product: { vendorId } } },
      },
      select: {
        items: {
          where: { product: { vendorId } },
          select: { quantity: true, unitPriceCents: true },
        },
      },
    }),
  ]);

  const revenueCents = completed.reduce(
    (sum, order) =>
      sum +
      order.items.reduce(
        (line, item) => line + item.quantity * item.unitPriceCents,
        0,
      ),
    0,
  );

  const recent = await getVendorOrders(vendorId);

  return {
    listings,
    orderCount,
    sales: completed.length,
    revenueCents,
    recent: recent.slice(0, 5),
  };
}

export function canBuyerCancel(status: OrderStatus) {
  return status === "RESERVED" || status === "CONFIRMED";
}

export function canVendorAdvance(status: OrderStatus, next: OrderStatus) {
  if (status === "RESERVED" && (next === "CONFIRMED" || next === "CANCELLED")) {
    return true;
  }
  if (status === "CONFIRMED" && (next === "COMPLETED" || next === "CANCELLED")) {
    return true;
  }
  return false;
}

export async function restoreStock(
  tx: Prisma.TransactionClient,
  items: { productId: string; quantity: number }[],
) {
  for (const item of items) {
    await tx.product.update({
      where: { id: item.productId },
      data: { stock: { increment: item.quantity } },
    });
  }
}
