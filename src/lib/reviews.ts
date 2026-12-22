import { database } from "./db";

export async function canReviewProduct(userId: string, productId: string) {
  const completed = await database().orderItem.findFirst({
    where: {
      productId,
      order: {
        buyerId: userId,
        status: "COMPLETED",
      },
    },
    select: { id: true },
  });

  if (!completed) {
    return { eligible: false, alreadyReviewed: false };
  }

  const existing = await database().review.findUnique({
    where: { productId_userId: { productId, userId } },
    select: { id: true },
  });

  return { eligible: true, alreadyReviewed: Boolean(existing) };
}
