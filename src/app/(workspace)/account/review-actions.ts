"use server";

import { revalidatePath } from "next/cache";
import { invalidateProductViews } from "@/lib/public-marketplace-cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth-guard";
import { database } from "@/lib/db";
import { canReviewProduct } from "@/lib/reviews";

const reviewSchema = z.object({
  productId: z.string().trim().min(1).max(100),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(10).max(2000),
});

export async function submitProductReview(formData: FormData) {
  const user = await requireRole("BUYER");
  const parsed = reviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    return { success: false, message: "Please provide a rating and a short review." };
  }

  const { productId, rating, body } = parsed.data;

  try {
    const access = await canReviewProduct(user.id, productId);
    if (!access.eligible) {
      return {
        success: false,
        message: "You can review a product after a completed pickup.",
      };
    }
    if (access.alreadyReviewed) {
      return { success: false, message: "You have already reviewed this product." };
    }

    const product = await database().product.findFirst({
      where: { id: productId, status: "PUBLISHED", vendor: { status: "APPROVED" } },
      select: { id: true },
    });

    if (!product) {
      return { success: false, message: "Product is unavailable." };
    }

    await database().review.create({
      data: {
        productId,
        userId: user.id,
        rating,
        body,
      },
    });

    invalidateProductViews(productId);
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    return { success: true, message: "Thank you for your review." };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return { success: false, message: "You have already reviewed this product." };
    }
    return { success: false, message: "Could not save your review." };
  }
}
