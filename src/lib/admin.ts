import { database } from "./db";

export async function getAdminOverview() {
  const db = database();
  const [
    vendorCount,
    pendingVendors,
    productCount,
    userCount,
    orderCount,
    completed,
    recentVendors,
    recentOrders,
  ] = await Promise.all([
    db.vendor.count(),
    db.vendor.count({ where: { status: "PENDING" } }),
    db.product.count(),
    db.user.count(),
    db.order.count(),
    db.order.aggregate({
      where: { status: "COMPLETED" },
      _sum: { totalCents: true },
      _count: true,
    }),
    db.vendor.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        owner: { select: { email: true } },
      },
    }),
    db.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        status: true,
        totalCents: true,
        createdAt: true,
        buyer: { select: { name: true } },
      },
    }),
  ]);

  return {
    vendorCount,
    pendingVendors,
    productCount,
    userCount,
    orderCount,
    completedCount: completed._count,
    revenueCents: completed._sum.totalCents ?? 0,
    recentVendors,
    recentOrders,
  };
}

export async function getMonthlyOrderActivity() {
  const since = new Date();
  since.setMonth(since.getMonth() - 5);
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const orders = await database().order.findMany({
    where: { createdAt: { gte: since } },
    select: { createdAt: true },
  });

  const buckets = new Map<string, number>();
  for (let i = 0; i < 6; i++) {
    const date = new Date(since);
    date.setMonth(since.getMonth() + i);
    const key = date.toLocaleString("en-US", { month: "short" });
    buckets.set(key, 0);
  }

  for (const order of orders) {
    const key = order.createdAt.toLocaleString("en-US", { month: "short" });
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
  }

  return [...buckets.entries()].map(([month, orders]) => ({ month, orders }));
}
