"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { invalidateProductViews } from "@/lib/public-marketplace-cache";
import { z } from "zod";
import { requireApprovedVendor } from "@/lib/auth-guard";
import { database } from "@/lib/db";

const productSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  categoryPath: z.string().min(1).max(255),
  price: z.coerce.number().finite().min(1).max(21474836.46),
  stock: z.coerce.number().int().min(0).max(1000000),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  images: z
    .array(
      z.union([
        z.string().url(),
        z.string().regex(/^\/images\/[\w./-]+$/),
      ]),
    )
    .max(5),
});

function readProductForm(formData: FormData) {
  const rawImages = String(formData.get("images") ?? "");
  return productSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    categoryPath: formData.get("categoryPath"),
    price: formData.get("price"),
    stock: formData.get("stock"),
    status: formData.get("status"),
    images: rawImages
      .split(/\r?\n/)
      .map((url) => url.trim())
      .filter(Boolean),
  });
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 70);
}

function refreshVendorPages(productId?: string) {
  invalidateProductViews(productId);
  revalidatePath("/vendor/products");
  revalidatePath("/vendor/dashboard");
  revalidatePath("/products");
}

export async function createVendorProduct(formData: FormData) {
  const { vendor } = await requireApprovedVendor();
  const parsed = readProductForm(formData);

  if (!parsed.success) {
    return { success: false, message: "Please check all product fields." };
  }

  const input = parsed.data;
  const category = await database().category.findUnique({
    where: { path: input.categoryPath },
    select: { id: true },
  });

  if (!category) {
    return { success: false, message: "Please select a valid category." };
  }

  const titleSlug = slugify(input.title) || "product";

  try {
    await database().product.create({
      data: {
        vendorId: vendor.id,
        categoryId: category.id,
        title: input.title,
        description: input.description,
        priceCents: Math.round(input.price * 100),
        stock: input.stock,
        status: input.status,
        slug: `${titleSlug}-${randomUUID().slice(0, 8)}`,
        images: {
          create: input.images.map((url, position) => ({
            url,
            position,
          })),
        },
      },
    });

    refreshVendorPages();
    return { success: true, message: "Product created successfully." };
  } catch {
    return { success: false, message: "Could not create the product. Please try again." };
  }
}

export async function updateVendorProduct(
  productId: string,
  formData: FormData,
) {
  const { vendor } = await requireApprovedVendor();
  const parsed = readProductForm(formData);

  if (!parsed.success || !productId) {
    return { success: false, message: "Please check the product information." };
  }

  const input = parsed.data;
  const category = await database().category.findUnique({
    where: { path: input.categoryPath },
    select: { id: true },
  });

  if (!category) {
    return { success: false, message: "Please select a valid category." };
  }

  try {
    const result = await database().$transaction(async (tx) => {
      const ownedProduct = await tx.product.findFirst({
        where: { id: productId, vendorId: vendor.id },
        select: { id: true },
      });

      if (!ownedProduct) return false;

      await tx.product.update({
        where: { id: ownedProduct.id },
        data: {
          title: input.title,
          description: input.description,
          categoryId: category.id,
          priceCents: Math.round(input.price * 100),
          stock: input.stock,
          status: input.status,
          images: {
            deleteMany: {},
            create: input.images.map((url, position) => ({
              url,
              position,
            })),
          },
        },
      });

      return true;
    });

    if (!result) {
      return { success: false, message: "Product not found in your store." };
    }

    refreshVendorPages(productId);
    revalidatePath(`/vendor/products/${productId}/edit`);
    return { success: true, message: "Product updated successfully." };
  } catch {
    return { success: false, message: "Could not update the product. Please try again." };
  }
}

export async function deleteVendorProduct(productId: string) {
  const { vendor } = await requireApprovedVendor();

  if (!productId) {
    return { success: false, message: "Invalid product." };
  }

  try {
    const result = await database().$transaction(async (tx) => {
      const product = await tx.product.findFirst({
        where: { id: productId, vendorId: vendor.id },
        select: {
          id: true,
          _count: { select: { orderItems: true } },
        },
      });

      if (!product) return "NOT_FOUND";
      if (product._count.orderItems > 0) return "HAS_ORDERS";

      await tx.product.delete({
        where: { id: product.id },
      });

      return "DELETED";
    });

    if (result === "NOT_FOUND") {
      return { success: false, message: "Product not found in your store." };
    }

    if (result === "HAS_ORDERS") {
      return {
        success: false,
        message: "This product has order history and cannot be deleted. Set it to draft instead.",
      };
    }

    refreshVendorPages(productId);
    return { success: true, message: "Product deleted successfully." };
  } catch {
    return { success: false, message: "Could not delete the product." };
  }
}