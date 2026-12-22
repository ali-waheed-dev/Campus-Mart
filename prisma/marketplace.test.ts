import "dotenv/config";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
after(async () => { await db.$disconnect(); });

test("seed counts match the documented dataset", async () => {
  assert.equal(await db.user.count({ where: { id: { startsWith: "seed-user-" } } }), 500);
  assert.equal(await db.vendor.count({ where: { id: { startsWith: "seed-vendor-" } } }), 50);
  assert.equal(await db.product.count({ where: { id: { startsWith: "seed-product-" } } }), 2000);
  assert.equal(await db.order.count({ where: { id: { startsWith: "seed-order-" } } }), 5000);
});
test("seed listings have owners, categories and images", async () => {
  const rows = await db.product.findMany({
    where: { id: { startsWith: "seed-product-" } },
    select: { priceCents: true, stock: true, vendor: { select: { owner: { select: { id: true } } } },
      category: { select: { parentId: true } }, images: { select: { url: true } } }
  });
  assert.equal(rows.length, 2000);
  for (const row of rows) {
    assert.ok(row.priceCents > 0 && row.stock >= 0);
    assert.ok(row.vendor.owner.id && row.category.parentId && row.images.length);
  }
});
test("seed order totals match their line items", async () => {
  const rows = await db.order.findMany({
    where: { id: { startsWith: "seed-order-" } },
    select: { totalCents: true, items: { select: { quantity: true, unitPriceCents: true } } }
  });
  assert.equal(rows.length, 5000);
  for (const row of rows) {
    assert.ok(row.items.length > 0);
    assert.equal(row.totalCents, row.items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0));
  }
});
