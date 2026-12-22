import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPublicProduct } from "@/lib/marketplace";
import { ProductReviews, ReviewsSkeleton } from "@/components/product-reviews";

export const dynamic = "force-dynamic";
export const metadata = { title: "Product reviews" };

export default async function ReviewsStream({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!await getPublicProduct(id)) notFound();
  return <main style={{ padding: 8 }}>
    <Suspense fallback={<ReviewsSkeleton/>}><ProductReviews productId={id}/></Suspense>
  </main>;
}
