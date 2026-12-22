import { database } from "./db";
import { canBuyerCancel, restoreStock } from "./orders";

export async function reserveCart(userId: string) {
  return database().$transaction(
      async (tx) => {
        const cart = await tx.cart.findUnique({
          where: { userId: userId },
          select: { id: true },
        });

        if (!cart) {
          throw new Error("EMPTY");
        }

        await tx.cart.update({
          where: { id: cart.id },
          data: { updatedAt: new Date() },
        });

        const items = await tx.cartItem.findMany({
          where: { cartId: cart.id },
          include: {
            product: {
              select: {
                id: true,
                priceCents: true,
                stock: true,
                status: true,
                vendorId: true,
                vendor: { select: { status: true } },
              },
            },
          },
        });

        if (items.length === 0) {
          throw new Error("EMPTY");
        }

        const groups = new Map<string, typeof items>();
        for (const item of items) {
          if (item.quantity < 1) throw new Error("QUANTITY");
          if (
            item.product.status !== "PUBLISHED" ||
            item.product.vendor.status !== "APPROVED"
          ) {
            throw new Error("UNAVAILABLE");
          }

          const updated = await tx.product.updateMany({
            where: {
              id: item.product.id,
              status: "PUBLISHED",
              stock: { gte: item.quantity },
              vendor: { status: "APPROVED" },
            },
            data: { stock: { decrement: item.quantity } },
          });

          if (updated.count !== 1) {
            throw new Error("STOCK");
          }

          const group = groups.get(item.product.vendorId) ?? [];
          group.push(item);
          groups.set(item.product.vendorId, group);
        }

        const createdIds: string[] = [];

        for (const groupItems of groups.values()) {
          const totalCents = groupItems.reduce(
            (sum, item) => sum + item.quantity * item.product.priceCents,
            0,
          );

          const order = await tx.order.create({
            data: {
              buyerId: userId,
              status: "RESERVED",
              totalCents,
              items: {
                create: groupItems.map((item) => ({
                  productId: item.product.id,
                  quantity: item.quantity,
                  unitPriceCents: item.product.priceCents,
                })),
              },
            },
            select: { id: true },
          });

          createdIds.push(order.id);
        }

        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        return createdIds;
      },
      { isolationLevel: "Serializable" },
    );
}

export async function cancelReservation(userId: string, orderId: string) {
    await database().$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, buyerId: userId },
        select: {
          id: true,
          status: true,
          items: { select: { productId: true, quantity: true } },
        },
      });

      if (!order) throw new Error("NOT_FOUND");
      if (!canBuyerCancel(order.status)) throw new Error("STATUS");

      const updated = await tx.order.updateMany({
        where: {
          id: order.id,
          buyerId: userId,
          status: { in: ["RESERVED", "CONFIRMED"] },
        },
        data: { status: "CANCELLED" },
      });

      if (updated.count !== 1) throw new Error("STATUS");
      await restoreStock(tx, order.items);
    });
}
