import { auth } from "@/auth";
import { database } from "@/lib/db";
import { redirect } from "next/navigation";

export type CampusMartRole = "BUYER" | "VENDOR" | "ADMIN";

function getDashboardPath(role: CampusMartRole) {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "VENDOR":
      return "/vendor/dashboard";
    default:
      return "/account";
  }
}

export async function requireUser() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return session.user;
}

export async function requireRole(requiredRole: CampusMartRole) {
  const user = await requireUser();

  if (user.role !== requiredRole) {
    redirect(getDashboardPath(user.role));
  }

  return user;
}

export async function requireApprovedVendor() {
  const user = await requireRole("VENDOR");

  const vendor = await database().vendor.findFirst({
    where: {
      ownerId: user.id,
      status: "APPROVED",
    },
    select: {
      id: true,
      name: true,
      status: true,
    },
  });

  if (!vendor) {
    redirect("/account");
  }

  return { user, vendor };
}