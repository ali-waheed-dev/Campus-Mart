
import { notFound } from "next/navigation";
import Link from "next/link";
import { cachedPublicProduct, cachedPublicProducts, cachedPublicVendor, cachedPublicProductImages } from "@/lib/public-marketplace-cache";
import { Breadcrumbs, PriceDisplay, RatingDisplay, SectionHeading } from "@/components/ui";
import { PublicProductGrid } from "@/components/product-card";
import { Gallery } from "@/components/gallery";
import { PublicWishlistButton, PublicReserveButton } from "@/components/marketplace-viewer";
import { LiveStock } from "@/components/live-stock";
import { ReviewsStreamFrame } from "@/components/reviews-stream-frame";

export const revalidate = 60;
export async function generateStaticParams() { return []; }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await cachedPublicProduct(id);
  if (!product) notFound();
  const [vendor, related, images] = await Promise.all([
    cachedPublicVendor(product.vendor),
    cachedPublicProducts({ category: product.category, exclude: id, size: 4 }),
    cachedPublicProductImages(id)
  ]);
  return <div className="container page">
    <Breadcrumbs items={[{ label: "Products", href: "/products" }, { label: product.name }]}/>
    <div className="detail">
      <Gallery src={product.image} alt={product.name} images={images}/>
      <div className="detail-copy">
        <div className="eyebrow">{product.category}</div><h1>{product.name}</h1>
        <div><RatingDisplay rating={product.rating}/> <span className="muted">({product.reviewCount} reviews)</span></div>
        <div><PriceDisplay price={product.price}/></div>
        <LiveStock productId={id} initialStock={product.stock}/>
        {vendor && <div className="panel"><Link href={"/vendors/" + vendor.slug}><strong>{vendor.name}</strong></Link><p>{vendor.specialty}</p></div>}
        <div className="detail-actions"><PublicReserveButton productId={id} stock={product.stock}/><PublicWishlistButton id={id}/></div>
        <h3>Product description</h3><p>{product.description}</p>
      </div>
    </div>
    <section className="section"><SectionHeading title="Product reviews"/>
      <ReviewsStreamFrame productId={id}/>
    </section>
    <section className="section"><SectionHeading title="Related finds"/>
      {related.items.length ? <PublicProductGrid items={related.items}/> : <p>No related listings yet.</p>}
    </section>
  </div>;
}
