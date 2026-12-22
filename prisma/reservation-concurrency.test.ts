import "dotenv/config";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { database } from "../src/lib/db";
import { reserveCart, cancelReservation } from "../src/lib/reservations";

const connection = process.env.CAMPUSMART_TEST_DATABASE_URL;
if (!connection) throw new Error("Set CAMPUSMART_TEST_DATABASE_URL to a disposable database.");
const url = new URL(connection);
if (!["postgres:", "postgresql:"].includes(url.protocol) ||
    !["localhost", "127.0.0.1"].includes(url.hostname) ||
    url.pathname !== "/campusmart_concurrency_test") {
  throw new Error("A dedicated local campusmart_concurrency_test database is required.");
}
process.env.DATABASE_URL = connection;
const db = database();
after(async () => { await db.$disconnect(); });

test("competing reservations and cancellations preserve the final unit", async () => {
  const suffix = randomUUID();
  const owner = await db.user.create({ data: { name: "Fixture vendor", email: "vendor-" + suffix + "@fixture.invalid", role: "VENDOR" } });
  const buyers = await Promise.all([1, 2].map(n => db.user.create({
    data: { name: "Fixture buyer " + n, email: "buyer-" + n + "-" + suffix + "@fixture.invalid" }
  })));
  const category = await db.category.create({ data: { name: "Fixture", slug: suffix, path: suffix } });
  const vendor = await db.vendor.create({ data: { ownerId: owner.id, name: "Fixture", slug: suffix, description: "Fixture", status: "APPROVED" } });
  const product = await db.product.create({ data: {
    vendorId: vendor.id, categoryId: category.id, title: "Fixture unit", slug: suffix,
    description: "Fixture", priceCents: 100, stock: 1, status: "PUBLISHED"
  } });
  await Promise.all(buyers.map(async buyer => {
    const cart = await db.cart.create({ data: { userId: buyer.id } });
    await db.cartItem.create({ data: { cartId: cart.id, productId: product.id, quantity: 1 } });
  }));

  const attempts = await Promise.allSettled(buyers.map(buyer => reserveCart(buyer.id)));
  assert.equal(attempts.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(attempts.filter(result => result.status === "rejected").length, 1);
  const orders = await db.order.findMany({ where: { buyerId: { in: buyers.map(b => b.id) } }, include: { items: true } });
  assert.equal(orders.length, 1);
  assert.equal(orders[0].items.length, 1);
  assert.equal(orders[0].status, "RESERVED");
  assert.equal((await db.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 0);

  const order = orders[0];
  const cancellations = await Promise.allSettled([
    cancelReservation(order.buyerId, order.id), cancelReservation(order.buyerId, order.id)
  ]);
  assert.equal(cancellations.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(cancellations.filter(result => result.status === "rejected").length, 1);
  await assert.rejects(cancelReservation(order.buyerId, order.id));
  assert.equal((await db.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 1);
  assert.equal((await db.order.findUniqueOrThrow({ where: { id: order.id } })).status, "CANCELLED");
  const cart = await db.cart.findUniqueOrThrow({ where: { userId: order.buyerId } });
  await db.cartItem.create({ data: { cartId: cart.id, productId: product.id, quantity: 1 } });
  const duplicate = await Promise.allSettled([reserveCart(order.buyerId), reserveCart(order.buyerId)]);
  assert.equal(duplicate.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(duplicate.filter(result => result.status === "rejected").length, 1);
  assert.equal(await db.order.count({ where: { buyerId: order.buyerId, status: "RESERVED" } }), 1);
  assert.equal((await db.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 0);
});
