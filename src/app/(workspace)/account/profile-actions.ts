"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { requireRole } from "@/lib/auth-guard";
import { database } from "@/lib/db";

const nameSchema = z.string().trim().min(2).max(80);
const passwordSchema = z.string().min(8).max(128);
const vendorSchema = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().min(10).max(1000),
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export async function updateBuyerName(formData: FormData) {
  const user = await requireRole("BUYER");
  const parsed = nameSchema.safeParse(formData.get("name"));

  if (!parsed.success) {
    return { success: false, message: "Please enter a valid name." };
  }

  await database().user.update({
    where: { id: user.id },
    data: { name: parsed.data },
  });

  revalidatePath("/account");
  revalidatePath("/account/profile");
  return { success: true, message: "Profile updated." };
}

export async function updateBuyerPassword(formData: FormData) {
  const user = await requireRole("BUYER");
  const current = passwordSchema.safeParse(formData.get("currentPassword"));
  const next = passwordSchema.safeParse(formData.get("newPassword"));

  if (!current.success || !next.success) {
    return { success: false, message: "Passwords must be 8–128 characters." };
  }

  if (Buffer.byteLength(next.data, "utf8") > 72) {
    return { success: false, message: "New password is too long." };
  }

  const record = await database().user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });

  if (!record?.passwordHash) {
    return { success: false, message: "Password cannot be changed for this account." };
  }

  const matches = await bcrypt.compare(current.data, record.passwordHash);
  if (!matches) {
    return { success: false, message: "Current password is incorrect." };
  }

  const passwordHash = await bcrypt.hash(next.data, 12);
  await database().user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      sessionVersion: { increment: 1 },
    },
  });

  return { success: true, message: "Password updated. Please log in again." };
}

export async function applyAsVendor(formData: FormData) {
  const user = await requireRole("BUYER");
  const parsed = vendorSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { success: false, message: "Please provide a store name and description." };
  }

  const existing = await database().vendor.findFirst({
    where: { ownerId: user.id },
    select: { id: true, status: true },
  });

  if (existing) {
    return {
      success: false,
      message:
        existing.status === "PENDING"
          ? "Your vendor application is already pending approval."
          : "A vendor profile is already linked to this account.",
    };
  }

  const base = slugify(parsed.data.name) || "campus-store";
  let slug = base;
  let attempt = 0;

  while (await database().vendor.findUnique({ where: { slug }, select: { id: true } })) {
    attempt += 1;
    slug = `${base}-${attempt}`;
    if (attempt > 50) {
      return { success: false, message: "Could not create a unique storefront URL." };
    }
  }

  await database().vendor.create({
    data: {
      ownerId: user.id,
      name: parsed.data.name,
      description: parsed.data.description,
      slug,
      status: "PENDING",
    },
  });

  revalidatePath("/account");
  revalidatePath("/account/profile");
  revalidatePath("/admin/vendors");
  return {
    success: true,
    message: "Application submitted. An administrator will review your storefront.",
  };
}
