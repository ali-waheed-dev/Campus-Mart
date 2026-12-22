import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const id = (kind: string, n: number) => `seed-${kind}-${String(n).padStart(4, "0")}`;
const first = ["Ayesha", "Hamza", "Zainab", "Ali", "Fatima", "Usman", "Hira", "Bilal", "Sara", "Omar"];
const last = ["Khan", "Ahmed", "Malik", "Shah", "Iqbal", "Raza", "Hassan", "Butt", "Siddiqui", "Mir"];
const groups = [
  ["books", "Books", "Engineering textbooks"],
  ["electronics", "Electronics", "Computer accessories"],
  ["calculators", "Calculators", "Scientific calculators"],
  ["stationery", "Stationery", "Study notebooks"],
  ["clothing", "Clothing", "Campus apparel"],
  ["hostel", "Hostel essentials", "Room accessories"],
  ["accessories", "Accessories", "Campus bags"],
  ["services", "Student services", "Study planning"]
];
const images = ["book", "laptop", "calculator", "notebook", "shirt", "lamp", "bag", "notebook"];
const titles = [
  ["Engineering Mathematics", "Organic Chemistry", "Introductory Economics", "Linear Algebra"],
  ["Student Laptop", "Wireless Headphones", "Study Computer", "Laptop Stand"],
  ["Scientific Calculator", "Exam Calculator", "Graphing Calculator"],
  ["Hardcover Study Journal", "Lecture Notes Journal", "Revision Notebook"],
  ["Cotton Campus Tee", "Campus Sweatshirt", "Casual Cotton Shirt"],
  ["Adjustable Desk Lamp", "Reading Light", "Study Desk Lamp"],
  ["Canvas Campus Backpack", "Library Tote Bag", "Student Backpack"],
  ["Study Planning Session", "Revision Planning Session", "Study Skills Session"]
];
const products = Array.from({ length: 2000 }, (_, i) => {
  const group = i % groups.length;
  return {
    id: id("product", i + 1), vendorId: id("vendor", i % 50 + 1),
    categoryId: id("category", group * 2 + 2),
    title: titles[group][Math.floor(i / groups.length) % titles[group].length],
    slug: `campus-listing-${i + 1}`,
    description: "Student marketplace listing with campus pickup.",
    priceCents: (450 + (i * 137 % 8500)) * 100,
    stock: i % 12 + 1, status: "PUBLISHED" as const
  };
});
async function batches<T>(rows: T[], write: (chunk: T[]) => Promise<unknown>) {
  for (let i = 0; i < rows.length; i += 250) await write(rows.slice(i, i + 250));
}
async function main() {
  const users = Array.from({ length: 500 }, (_, i) => ({
    id: id("user", i + 1), name: `${first[i % 10]} ${last[Math.floor(i / 10) % 10]} ${Math.floor(i / 100) + 1}`,
    email: `sample-${i + 1}@campusmart.test`, role: i < 50 ? "VENDOR" as const : "BUYER" as const
  }));
  await batches(users, data => db.user.createMany({ data, skipDuplicates: true }));
  const vendors = Array.from({ length: 50 }, (_, i) => ({
    id: id("vendor", i + 1), ownerId: id("user", i + 1), slug: `campus-store-${i + 1}`,
    name: `${first[i % 10]}'s Campus Store ${Math.floor(i / 10) + 1}`,
    description: "Student essentials available for campus pickup.", status: "APPROVED" as const
  }));
  await db.vendor.createMany({ data: vendors, skipDuplicates: true });
  for (const [i, [slug, name]] of groups.entries()) {
    await db.category.createMany({ data: [{ id: id("category", i * 2 + 1), slug, name, path: slug }], skipDuplicates: true });
  }
  for (const [i, [slug, , child]] of groups.entries()) {
    await db.category.createMany({ data: [{ id: id("category", i * 2 + 2), parentId: id("category", i * 2 + 1), slug: "campus", name: child, path: slug + "/campus" }], skipDuplicates: true });
  }
  await batches(products, data => db.product.createMany({ data, skipDuplicates: true }));
  const photos = products.map((p, i) => ({
    id: id("image", i + 1), productId: p.id, url: "/images/" + images[i % images.length] + ".jpg", position: 0
  }));
  await batches(photos, data => db.productImage.createMany({ data, skipDuplicates: true }));
  const orders = Array.from({ length: 5000 }, (_, i) => {
    const product = products[(i * 37) % products.length];
    const quantity = i % 3 + 1;
    return { id: id("order", i + 1), buyerId: id("user", 51 + i % 450),
      status: "COMPLETED" as const, totalCents: product.priceCents * quantity };
  });
  await batches(orders, data => db.order.createMany({ data, skipDuplicates: true }));
  const items = orders.map((o, i) => {
    const p = products[(i * 37) % products.length];
    return { id: id("item", i + 1), orderId: o.id, productId: p.id, quantity: i % 3 + 1, unitPriceCents: p.priceCents };
  });
  await batches(items, data => db.orderItem.createMany({ data, skipDuplicates: true }));
  const wishlist = products.map((p, i) => ({ productId: p.id, userId: id("user", 51 + i % 450) }));
  await batches(wishlist, data => db.wishlistItem.createMany({ data, skipDuplicates: true }));
  const reviews = products.map((p, i) => ({
    id: id("review", i + 1), productId: p.id, userId: id("user", 51 + i % 450),
    rating: 4 + i % 2, body: "As described and easy to collect on campus."
  }));
  await batches(reviews, data => db.review.createMany({ data, skipDuplicates: true }));
  const counts = {
    users: await db.user.count({ where: { id: { startsWith: "seed-user-" } } }),
    vendors: await db.vendor.count({ where: { id: { startsWith: "seed-vendor-" } } }),
    products: await db.product.count({ where: { id: { startsWith: "seed-product-" } } }),
    orders: await db.order.count({ where: { id: { startsWith: "seed-order-" } } }),
    orderItems: await db.orderItem.count({ where: { id: { startsWith: "seed-item-" } } }),
    reviews: await db.review.count({ where: { id: { startsWith: "seed-review-" } } })
  };
  console.log(counts);
  if (counts.users !== 500 || counts.vendors !== 50 || counts.products !== 2000 || counts.orders !== 5000)
    throw new Error("Seed counts differ from expected values");
}
main().finally(() => db.$disconnect()).catch(error => { console.error(error); process.exitCode = 1; });
