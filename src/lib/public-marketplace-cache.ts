import { unstable_cache, revalidateTag, revalidatePath } from "next/cache";
import {
  getPublicCategories, getPublicProduct, getPublicProductImages, getPublicProducts,
  getPublicVendor, getPublicVendors
} from "./marketplace";
import { database } from "./db";

const options = (tags: string[]) => ({ revalidate: 60, tags });
export const cachedPublicProducts = unstable_cache(
  getPublicProducts, ["public-products-v1"], options(["marketplace-products", "marketplace-visibility", "marketplace-stock"])
);
export const cachedPublicCategories = unstable_cache(
  getPublicCategories, ["public-categories-v1"], options(["marketplace-categories"])
);
export const cachedPublicVendors = unstable_cache(
  getPublicVendors, ["public-vendors-v1"], options(["marketplace-vendors"])
);
export function cachedPublicProduct(id: string) {
  return unstable_cache(getPublicProduct, ["public-product-v1"], options([
    "marketplace-product:" + id, "marketplace-visibility", "marketplace-stock"
  ]))(id);
}
export function cachedPublicProductImages(id: string) {
  return unstable_cache(getPublicProductImages, ["public-images-v1"], options([
    "marketplace-product:" + id, "marketplace-visibility"
  ]))(id);
}
export function cachedPublicVendor(slug: string) {
  return unstable_cache(getPublicVendor, ["public-vendor-v1"], options([
    "marketplace-vendor:" + slug, "marketplace-visibility"
  ]))(slug);
}
export function cachedPublicCategory(path: string) {
  return unstable_cache(async (value: string) => database().category.findUnique({
    where: { path: value }, select: { name: true, slug: true, path: true }
  }), ["public-category-v1"], options(["marketplace-categories"]))(path);
}

// Call only after a successful mutation has committed.
export function invalidateProductViews(id?: string, vendorSlug?: string) {
  revalidateTag("marketplace-products", { expire: 0 });
  if (id) {
    revalidateTag("marketplace-product:" + id, { expire: 0 });
    revalidatePath("/products/" + id);
  }
  if (vendorSlug) revalidateTag("marketplace-vendor:" + vendorSlug, { expire: 0 });
  revalidatePath("/products");
  revalidatePath("/");
}
export function invalidateVendorViews(slug?: string) {
  revalidateTag("marketplace-vendors", { expire: 0 });
  revalidateTag("marketplace-visibility", { expire: 0 });
  if (slug) revalidateTag("marketplace-vendor:" + slug, { expire: 0 });
  revalidatePath("/vendors");
  revalidatePath("/");
}
export function invalidateCategoryViews() {
  revalidateTag("marketplace-categories", { expire: 0 });
  revalidateTag("marketplace-products", { expire: 0 });
}

export function invalidateStockViews() {
  revalidateTag("marketplace-stock", { expire: 0 });
}
