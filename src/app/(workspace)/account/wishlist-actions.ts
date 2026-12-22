
"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth-guard";
import { database } from "@/lib/db";

export async function toggleWishlist(productId: string) {
  const user = await requireRole("BUYER");

  if (
    typeof productId !== "string" ||
    productId.length < 1 ||
    productId.length > 100
  ) {
    return { success: false, message: "Invalid product." };
  }

  try {
    const db = database();

    const product = await db.product.findFirst({
      where: {
        id: productId,
        status: "PUBLISHED",
        vendor: { status: "APPROVED" },
      },
      select: { id: true },
    });

    if (!product) {
      return { success: false, message: "Product is unavailable." };
    }

    const existing = await db.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: user.id,
          productId,
        },
      },
    });

    if (existing) {
      await db.wishlistItem.delete({
        where: {
          userId_productId: {
            userId: user.id,
            productId,
          },
        },
      });


      revalidatePath("/account/wishlist");

      return {
        success: true,
        saved: false,
        message: "Removed from wishlist.",
      };
    }

    try {
      await db.wishlistItem.create({
        data: { userId: user.id, productId },
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
      ) {
  
        return {
          success: true,
          saved: true,
          message: "Added to wishlist.",
        };
      }
      throw error;
    }


    revalidatePath("/account/wishlist");

    return {
      success: true,
      saved: true,
      message: "Added to wishlist.",
    };
  } catch {
    return {
      success: false,
      message: "Could not update your wishlist. Please try again.",
    };
  }
}
