import { database } from "./db";

export type MonthlyActivity = { month: string; orders: number };

// Calendar boundaries follow the server's local time, like formatDate.
export function reportingMonths(now = new Date()) {
  return Array.from({ length: 6 }, (_, i) => {
    const start = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    return {
      start,
      month: start.toLocaleDateString("en-PK", { month: "short", year: "2-digit" }),
      orders: 0
    };
  });
}

export function bucketOrderActivity(dates: Date[], now = new Date()): MonthlyActivity[] {
  const months = reportingMonths(now);
  const byMonth = new Map(months.map(m => [m.start.getFullYear() * 12 + m.start.getMonth(), m]));
  for (const date of dates) {
    const bucket = byMonth.get(date.getFullYear() * 12 + date.getMonth());
    if (bucket) bucket.orders++;
  }
  return months.map(({ month, orders }) => ({ month, orders }));
}

export async function getAdminReports(now = new Date()) {
  const db = database();
  const months = reportingMonths(now);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const [vendorCount, statuses, dates] = await Promise.all([
    db.vendor.count(),
    db.order.groupBy({
      by: ["status"],
      _count: { _all: true },
      _sum: { totalCents: true }
    }),
    db.order.findMany({
      where: { createdAt: { gte: months[0].start, lt: end } },
      select: { createdAt: true }
    })
  ]);
  const count = (status: typeof statuses[number]["status"]) =>
    statuses.find(s => s.status === status)?._count._all ?? 0;
  const completed = statuses.find(s => s.status === "COMPLETED");
  return {
    vendorCount,
    orderCount: statuses.reduce((sum, s) => sum + s._count._all, 0),
    completedCount: count("COMPLETED"),
    revenueCents: completed?._sum.totalCents ?? 0,
    pendingCount: count("RESERVED") + count("CONFIRMED"),
    cancelledCount: count("CANCELLED"),
    activity: bucketOrderActivity(dates.map(d => d.createdAt), now)
  };
}
export async function getAdminVendorDirectory() {
  const rows = await database().vendor.findMany({
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      createdAt: true,
      owner: { select: { name: true, email: true } },
      products: {
        select: {
          category: { select: { name: true } }
        }
      }
    }
  });

  return rows.map(v => ({
    id: v.id,
    name: v.name,
    slug: v.slug,
    status: v.status,
    owner: v.owner,
    createdAt: v.createdAt,
    categories: [...new Set(v.products.map(p => p.category.name))].sort()
  }));
}