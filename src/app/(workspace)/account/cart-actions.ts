"use server";

import { revalidatePath } from "next/cache";
import { invalidateStockViews } from "@/lib/public-marketplace-cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth-guard";
import { database } from "@/lib/db";
import { restoreStock, canVendorAdvance } from "@/lib/orders";
import { reserveCart, cancelReservation } from "@/lib/reservations";

const productIdSchema = z.string().trim().min(1).max(100);
const quantitySchema = z.coerce.number().int().min(1).max(1000);

function refreshCommerce() {

  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/account");
  revalidatePath("/account/orders");
  revalidatePath("/vendor/orders");
  revalidatePath("/admin");
}

export async function addToCart(productId: string, quantity: number) {
  const user = await requireRole("BUYER");
  const parsedId = productIdSchema.safeParse(productId);
  const parsedQty = quantitySchema.safeParse(quantity);

  if (!parsedId.success || !parsedQty.success) {
    return { success: false, message: "Invalid product or quantity." };
  }

  try {
    await database().$transaction(async (tx) => {
      const product = await tx.product.findFirst({
        where: {
          id: parsedId.data,
          status: "PUBLISHED",
          vendor: { status: "APPROVED" },
        },
        select: { id: true, stock: true },
      });

      if (!product || product.stock < 1) {
        throw new Error("UNAVAILABLE");
      }

      const cart = await tx.cart.upsert({
        where: { userId: user.id },
        create: { userId: user.id },
        update: {},
      });

      const existing = await tx.cartItem.findUnique({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId: product.id,
          },
        },
      });

      const nextQuantity = (existing?.quantity ?? 0) + parsedQty.data;
      if (nextQuantity > product.stock) {
        throw new Error("STOCK");
      }

      await tx.cartItem.upsert({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId: product.id,
          },
        },
        create: {
          cartId: cart.id,
          productId: product.id,
          quantity: parsedQty.data,
        },
        update: { quantity: nextQuantity },
      });
    });

    refreshCommerce();
    return { success: true, message: "Added to cart." };
  } catch (error) {
    if (error instanceof Error && error.message === "UNAVAILABLE") {
      return { success: false, message: "This product is unavailable." };
    }
    if (error instanceof Error && error.message === "STOCK") {
      return { success: false, message: "Not enough stock for that quantity." };
    }
    return { success: false, message: "Could not update your cart." };
  }
}

export async function updateCartQuantity(itemId: string, quantity: number) {
  const user = await requireRole("BUYER");
  const parsedId = productIdSchema.safeParse(itemId);
  const parsedQty = z.coerce.number().int().min(0).max(1000).safeParse(quantity);

  if (!parsedId.success || !parsedQty.success) {
    return { success: false, message: "Invalid cart update." };
  }

  try {
    await database().$transaction(async (tx) => {
      const item = await tx.cartItem.findFirst({
        where: { id: parsedId.data, cart: { userId: user.id } },
        include: {
          product: {
            select: {
              stock: true,
              status: true,
              vendor: { select: { status: true } },
            },
          },
        },
      });

      if (!item) throw new Error("NOT_FOUND");

      if (parsedQty.data === 0) {
        await tx.cartItem.delete({ where: { id: item.id } });
        return;
      }

      if (
        item.product.status !== "PUBLISHED" ||
        item.product.vendor.status !== "APPROVED" ||
        parsedQty.data > item.product.stock
      ) {
        throw new Error("STOCK");
      }

      await tx.cartItem.update({
        where: { id: item.id },
        data: { quantity: parsedQty.data },
      });
    });

    refreshCommerce();
    return { success: true, message: "Cart updated." };
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK") {
      return { success: false, message: "Quantity exceeds available stock." };
    }
    return { success: false, message: "Could not update your cart." };
  }
}

export async function removeCartItem(itemId: string) {
  return updateCartQuantity(itemId, 0);
}

export async function checkoutCart() {
  const user = await requireRole("BUYER");

  try {
    const orderIds = await reserveCart(user.id);

    invalidateStockViews();
    refreshCommerce();
    return {
      success: true,
      orderIds,
      message: "Reservation confirmed.",
    };
  } catch (error) {
    if (error instanceof Error && error.message === "EMPTY") {
      return { success: false, message: "Your cart is empty." };
    }
    if (error instanceof Error && error.message === "STOCK") {
      return {
        success: false,
        message: "Some items no longer have enough stock.",
      };
    }
    if (error instanceof Error && error.message === "UNAVAILABLE") {
      return {
        success: false,
        message: "A product in your cart is no longer available.",
      };
    }
    return {
      success: false,
      message: "Checkout could not be completed. Your cart was not cleared.",
    };
  }
}

export async function cancelBuyerOrder(orderId: string) {
  const user = await requireRole("BUYER");
  const parsedId = productIdSchema.safeParse(orderId);

  if (!parsedId.success) {
    return { success: false, message: "Invalid reservation." };
  }

  try {
    await cancelReservation(user.id, parsedId.data);

    invalidateStockViews();
    refreshCommerce();
    return { success: true, message: "Reservation cancelled and stock restored." };
  } catch (error) {
    if (error instanceof Error && error.message === "STATUS") {
      return { success: false, message: "This reservation cannot be cancelled." };
    }
    return { success: false, message: "Could not cancel the reservation." };
  }
}

export async function updateVendorOrderStatus(orderId: string, nextStatus: string) {
  const { requireApprovedVendor } = await import("@/lib/auth-guard");
  const { vendor } = await requireApprovedVendor();
  const parsedId = productIdSchema.safeParse(orderId);
  const parsedStatus = z
    .enum(["CONFIRMED", "COMPLETED", "CANCELLED"])
    .safeParse(nextStatus);

  if (!parsedId.success || !parsedStatus.success) {
    return { success: false, message: "Invalid order update." };
  }

  try {
    await database().$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: {
          id: parsedId.data,
          items: { some: { product: { vendorId: vendor.id } } },
        },
        select: {
          id: true,
          status: true,
          items: {
            select: {
              productId: true,
              quantity: true,
              product: { select: { vendorId: true } },
            },
          },
        },
      });

      if (!order) throw new Error("NOT_FOUND");

      const ownsAll = order.items.every(
        (item) => item.product.vendorId === vendor.id,
      );
      if (!ownsAll) throw new Error("FORBIDDEN");

      if (!canVendorAdvance(order.status, parsedStatus.data)) {
        throw new Error("STATUS");
      }

      const updated = await tx.order.updateMany({
        where: { id: order.id, status: order.status },
        data: { status: parsedStatus.data },
      });

      if (updated.count !== 1) throw new Error("STATUS");

      if (parsedStatus.data === "CANCELLED") {
        await restoreStock(
          tx,
          order.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        );
      }
    });

    invalidateStockViews();
    refreshCommerce();
    return { success: true, message: "Order status updated." };
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return {
        success: false,
        message: "This order includes items from another vendor.",
      };
    }
    if (error instanceof Error && error.message === "STATUS") {
      return { success: false, message: "That status change is not allowed." };
    }
    return { success: false, message: "Could not update the order." };
  }
}
