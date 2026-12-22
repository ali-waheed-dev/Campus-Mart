"use server";

import { revalidatePath } from "next/cache";
import { invalidateProductViews, invalidateVendorViews, invalidateStockViews } from "@/lib/public-marketplace-cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth-guard";
import { database } from "@/lib/db";
import { canVendorAdvance, restoreStock } from "@/lib/orders";

const idSchema = z.string().trim().min(1).max(100);

function refreshAdmin() {
  revalidatePath("/admin");
  revalidatePath("/admin/vendors");
  revalidatePath("/admin/users");
  revalidatePath("/admin/products");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/reports");


}

export async function setVendorStatus(vendorId: string, status: string) {
  const admin = await requireRole("ADMIN");
  const parsedId = idSchema.safeParse(vendorId);
  const parsedStatus = z.enum(["APPROVED", "SUSPENDED", "PENDING"]).safeParse(status);

  if (!parsedId.success || !parsedStatus.success) {
    return { success: false, message: "Invalid vendor update." };
  }

  try {
    await database().$transaction(async (tx) => {
      const vendor = await tx.vendor.findUnique({
        where: { id: parsedId.data },
        select: { id: true, ownerId: true, owner: { select: { role: true } } },
      });

      if (!vendor) throw new Error("NOT_FOUND");
      if (vendor.ownerId === admin.id) throw new Error("SELF");

      await tx.vendor.update({
        where: { id: vendor.id },
        data: { status: parsedStatus.data },
      });

      if (parsedStatus.data === "APPROVED" && vendor.owner.role === "BUYER") {
        await tx.user.update({
          where: { id: vendor.ownerId },
          data: { role: "VENDOR" },
        });
      }
    });

    refreshAdmin();
    invalidateVendorViews();
    return { success: true, message: "Vendor status updated." };
  } catch {
    return { success: false, message: "Could not update the vendor." };
  }
}

export async function setUserActive(userId: string, isActive: boolean) {
  const admin = await requireRole("ADMIN");
  const parsedId = idSchema.safeParse(userId);

  if (!parsedId.success) {
    return { success: false, message: "Invalid user." };
  }

  if (parsedId.data === admin.id) {
    return { success: false, message: "You cannot change your own account status." };
  }

  const target = await database().user.findUnique({
    where: { id: parsedId.data },
    select: { id: true, role: true },
  });

  if (!target) {
    return { success: false, message: "User not found." };
  }

  if (target.role === "ADMIN") {
    return { success: false, message: "Administrator accounts cannot be changed here." };
  }

  await database().user.update({
    where: { id: target.id },
    data: {
      isActive,
      sessionVersion: { increment: 1 },
    },
  });

  refreshAdmin();
  return {
    success: true,
    message: isActive ? "User reactivated." : "User deactivated and signed out.",
  };
}

export async function moderateProduct(productId: string, status: string) {
  await requireRole("ADMIN");
  const parsedId = idSchema.safeParse(productId);
  const parsedStatus = z.enum(["DRAFT", "PUBLISHED"]).safeParse(status);

  if (!parsedId.success || !parsedStatus.success) {
    return { success: false, message: "Invalid product update." };
  }

  const result = await database().product.updateMany({
    where: { id: parsedId.data },
    data: { status: parsedStatus.data },
  });

  if (result.count !== 1) {
    return { success: false, message: "Product not found." };
  }

  refreshAdmin();
  invalidateProductViews(parsedId.data);
  revalidatePath(`/products/${parsedId.data}`);
  return { success: true, message: "Product listing updated." };
}

export async function adminUpdateOrderStatus(orderId: string, nextStatus: string) {
  await requireRole("ADMIN");
  const parsedId = idSchema.safeParse(orderId);
  const parsedStatus = z
    .enum(["RESERVED", "CONFIRMED", "COMPLETED", "CANCELLED"])
    .safeParse(nextStatus);

  if (!parsedId.success || !parsedStatus.success) {
    return { success: false, message: "Invalid order update." };
  }

  try {
    await database().$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: parsedId.data },
        select: {
          id: true,
          status: true,
          items: { select: { productId: true, quantity: true } },
        },
      });

      if (!order) throw new Error("NOT_FOUND");

      const allowed =
        canVendorAdvance(order.status, parsedStatus.data) ||
        (order.status === "RESERVED" && parsedStatus.data === "CANCELLED") ||
        (order.status === "CONFIRMED" && parsedStatus.data === "CANCELLED");

      if (!allowed || order.status === parsedStatus.data) {
        throw new Error("STATUS");
      }

      const updated = await tx.order.updateMany({
        where: { id: order.id, status: order.status },
        data: { status: parsedStatus.data },
      });

      if (updated.count !== 1) throw new Error("STATUS");

      if (parsedStatus.data === "CANCELLED" && order.status !== "CANCELLED") {
        await restoreStock(tx, order.items);
      }
    });

    refreshAdmin();
    invalidateStockViews();
    return { success: true, message: "Order updated." };
  } catch {
    return { success: false, message: "Could not update that order." };
  }
}
