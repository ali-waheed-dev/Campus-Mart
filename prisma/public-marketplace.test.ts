import "dotenv/config";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { getPublicProducts, getPublicProduct, getPublicCategories, getPublicVendors, getPublicVendorPage, getPublicReviews } from "../src/lib/marketplace";
import { database } from "../src/lib/db";

after(async () => { await database().$disconnect(); });
test("catalogue pages contain database listings and respect price filters", async () => {
  const result = await getPublicProducts({ min: 450, max: 2000, size: 6, sort: "price-asc" });
  assert.ok(result.total > 0 && result.items.length > 0 && result.items.length <= 6);
  for (const p of result.items) assert.ok(p.price >= 450 && p.price <= 2000);
  assert.ok(result.items.every((p, i, all) => i === 0 || all[i-1].price <= p.price));
});
test("listing detail and review aggregates correspond to the catalogue", async () => {
  const { items } = await getPublicProducts({ size: 1 });
  assert.ok(items[0]);
  const detail = await getPublicProduct(items[0].id);
  assert.equal(detail?.name, items[0].name);
  const reviews = await getPublicReviews(items[0].id);
  assert.ok((detail?.reviewCount ?? 0) >= reviews.length);
});
test("category and vendor searches return matching listings", async () => {
  const categories = await getPublicCategories();
  const vendors = await getPublicVendors("", 1);
  assert.ok(categories.length && vendors.length);
  const result = await getPublicProducts({ category: categories[0].slug, vendor: vendors[0].slug, size: 6 });
  for (const p of result.items) {
    assert.equal(p.category, categories[0].slug);
    assert.equal(p.vendor, vendors[0].slug);
  }
  const search = await getPublicProducts({ q: "Engineering Mathematics", size: 6 });
  assert.ok(search.items.length && search.items.every(p => p.name.includes("Engineering Mathematics")));
});

test("vendor discovery returns current approved stores in stable recent-update order", async () => {
  const db = database();
  const expected = await db.vendor.findMany({
    where: { status: "APPROVED" },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    select: { slug: true }
  });
  const featured = await getPublicVendors("", 4);
  assert.deepEqual(featured.map(v => v.slug), expected.slice(0, 4).map(v => v.slug));
  const first = await getPublicVendorPage();
  assert.equal(first.total, expected.length);
  const slugs = [...first.items.map(v => v.slug)];
  for (let page = 2; page <= first.pages; page++) {
    slugs.push(...(await getPublicVendorPage("", page)).items.map(v => v.slug));
  }
  assert.deepEqual(slugs, expected.map(v => v.slug));
});