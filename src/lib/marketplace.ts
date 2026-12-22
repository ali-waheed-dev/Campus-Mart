import type { Prisma } from "@/generated/prisma/client";
import { database } from "./db";
import type { Category, Product, Vendor } from "./data";

const productSelect = {
  id: true, title: true, description: true, priceCents: true, stock: true, createdAt: true,
  vendor: { select: { slug: true, name: true } },
  category: { select: { path: true } },
  images: { orderBy: { position: "asc" as const }, take: 1, select: { url: true } }
} satisfies Prisma.ProductSelect;
type ProductRow = Prisma.ProductGetPayload<{ select: typeof productSelect }>;
const publicProducts: Prisma.ProductWhereInput = { status: "PUBLISHED", vendor: { status: "APPROVED" } };

async function presentProducts(rows: ProductRow[]): Promise<Product[]> {
  if (!rows.length) return [];
  const ratings = await database().review.groupBy({
    by: ["productId"], where: { productId: { in: rows.map(p => p.id) } },
    _avg: { rating: true }, _count: { _all: true }
  });
  const byId = new Map(ratings.map(r => [r.productId, r]));
  return rows.map(p => ({
    id: p.id, name: p.title, description: p.description, price: p.priceCents / 100,
    stock: p.stock, vendor: p.vendor.slug, vendorName: p.vendor.name,
    category: p.category.path.split("/")[0], image: p.images[0]?.url || "/images/book.jpg",
    condition: "", rating: byId.get(p.id)?._avg.rating ?? 0,
    reviewCount: byId.get(p.id)?._count._all ?? 0, date: p.createdAt.toISOString()
  }));
}

export async function getPublicProducts(options: {
  q?: string; category?: string; min?: number; max?: number; available?: boolean;
  sort?: string; page?: number; size?: number; vendor?: string; exclude?: string;
} = {}) {
  const { q, category, min, max, available, sort, vendor, exclude } = options;
  const size = Math.min(48, Math.max(1, options.size || 6));
  const page = Math.max(1, Math.floor(options.page || 1));
  const where: Prisma.ProductWhereInput = {
    ...publicProducts,
    ...(q ? { OR: [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { vendor: { name: { contains: q, mode: "insensitive" } } }
    ] } : {}),
    ...(category ? { category: { OR: [{ path: category }, { path: { startsWith: category + "/" } }] } } : {}),
    ...(min !== undefined || max !== undefined ? { priceCents: {
      ...(min !== undefined ? { gte: Math.round(min * 100) } : {}),
      ...(max !== undefined ? { lte: Math.round(max * 100) } : {})
    } } : {}),
    ...(available ? { stock: { gt: 0 } } : {}),
    ...(vendor ? { vendor: { slug: vendor, status: "APPROVED" } } : {}),
    ...(exclude ? { id: { not: exclude } } : {})
  };
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sort === "price-asc" ? [{ priceCents: "asc" }, { id: "asc" }] :
    sort === "price-desc" ? [{ priceCents: "desc" }, { id: "asc" }] :
    sort === "rating" ? [{ reviews: { _count: "desc" } }, { id: "asc" }] :
    [{ createdAt: "desc" }, { id: "asc" }];
  const total = await database().product.count({ where });
  const current = Math.min(Math.max(1, Math.ceil(total / size)), page);
  const rows = await database().product.findMany({
    where, orderBy, skip: (current - 1) * size, take: size, select: productSelect
  });
  return { items: await presentProducts(rows), total, page: current, pages: Math.max(1, Math.ceil(total / size)) };
}

export async function getPublicProduct(id: string) {
  const row = await database().product.findFirst({ where: { ...publicProducts, id }, select: productSelect });
  return row ? (await presentProducts([row]))[0] : null;
}
export async function getPublicReviews(productId: string) {
  return database().review.findMany({
    where: { productId }, orderBy: { createdAt: "desc" }, take: 50,
    select: { id: true, rating: true, body: true, user: { select: { name: true } } }
  });
}
export async function getPublicProductImages(productId: string) {
  const rows = await database().productImage.findMany({
    where: { productId, product: publicProducts }, orderBy: { position: "asc" }, select: { url: true }
  });
  return [...new Set(rows.map(row => row.url))];
}
export async function getPublicCategories(): Promise<Category[]> {
  const rows = await database().category.findMany({
    where: { parentId: null }, orderBy: { name: "asc" }, select: { slug: true, name: true }
  });
  const icons: Record<string, string> = {
    books: "book", electronics: "device", calculators: "device", stationery: "pen",
    clothing: "shirt", hostel: "home", accessories: "home", services: "spark"
  };
  return rows.map(c => ({ ...c, icon: icons[c.slug] || "spark", description: c.name }));
}
const vendorColors = ["#d9e5d7", "#d9e4ff", "#f4ddbd", "#eadcf1"];
type VendorRow = { slug: string; name: string; description: string };
function presentVendor(v: VendorRow, i = 0): Vendor {
  return {
    slug: v.slug, name: v.name, bio: v.description,
    initials: v.name.split(/\s+/).slice(0, 2).map(x => x[0]).join("").toUpperCase(),
    specialty: "Student storefront", campus: "Campus marketplace", color: vendorColors[i % vendorColors.length], rating: 0
  };
}
function publicVendorWhere(q: string): Prisma.VendorWhereInput {
  return { status: "APPROVED", ...(q ? { name: { contains: q, mode: "insensitive" } } : {}) };
}

async function queryPublicVendors(q: string, size: number, skip = 0): Promise<Vendor[]> {
  const rows = await database().vendor.findMany({
    where: publicVendorWhere(q),
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    skip, take: size, select: { slug: true, name: true, description: true }
  });
  return rows.map(presentVendor);
}

export async function getPublicVendors(q = "", size = 24): Promise<Vendor[]> {
  return queryPublicVendors(q, size);
}

export async function getPublicVendorPage(q = "", requestedPage = 1) {
  const size = 24;
  const total = await database().vendor.count({ where: publicVendorWhere(q) });
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.min(pages, Math.max(1, Math.floor(requestedPage) || 1));
  const items = await queryPublicVendors(q, size, (page - 1) * size);
  return { items, total, page, pages };
}
export async function getPublicVendor(slug: string): Promise<Vendor | null> {
  const row = await database().vendor.findFirst({
    where: { slug, status: "APPROVED" }, select: { slug: true, name: true, description: true }
  });
  return row ? presentVendor(row) : null;
}

export async function getWishlistProducts(userId: string): Promise<Product[]> {
  const rows = await database().wishlistItem.findMany({
    where: {
      userId,
      product: publicProducts,
    },
    orderBy: {
      product: { createdAt: "desc" },
    },
    select: {
      product: {
        select: productSelect,
      },
    },
  });

  return presentProducts(rows.map((item) => item.product));
}
