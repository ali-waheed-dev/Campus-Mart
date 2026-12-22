import { getPublicReviews } from "@/lib/marketplace";
import { RatingDisplay } from "./product-card";

export function ReviewsSkeleton() {
  return <div aria-label="Loading product reviews" aria-busy="true">
    {[1, 2].map(n => <div className="panel" key={n}><div className="skeleton" style={{ height: 50 }}/></div>)}
  </div>;
}

export async function ProductReviews({ productId }: { productId: string }) {
  const reviews = await getPublicReviews(productId).catch(() => null);
  if (!reviews) return <p role="status">Reviews are temporarily unavailable. Please try again later.</p>;
  if (!reviews.length) return <div className="empty"><h3>No reviews yet</h3><p>Reviews will appear here when available.</p></div>;
  return <>{reviews.map(review => <article className="panel" key={review.id}>
    <strong>{review.user.name}</strong> <RatingDisplay rating={review.rating}/><p>{review.body}</p>
  </article>)}</>;
}
