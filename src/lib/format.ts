import type { OrderStatus } from "@/generated/prisma/client";

export function formatCents(cents: number) {
  return "Rs. " + (cents / 100).toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function formatDate(value: Date) {
  return value.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function orderStatusLabel(status: OrderStatus) {
  switch (status) {
    case "RESERVED":
      return "Reserved";
    case "CONFIRMED":
      return "Confirmed for pickup";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}
