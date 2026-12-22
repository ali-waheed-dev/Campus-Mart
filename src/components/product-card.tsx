import Link from "next/link";
import { Star } from "lucide-react";
import { money, vendorFor, type Product } from "@/lib/data";
import { WishlistButton } from "./wishlist-button";
import { PublicWishlistButton } from "./marketplace-viewer";
import { ProductImage } from "./visual";
export function PriceDisplay({price}:{price:number}){return <span className="price">{money(price)}</span>}
export function RatingDisplay({rating}:{rating:number}){return rating>0?<span className="rating"><Star size={14} fill="currentColor"/> {rating.toFixed(1)}</span>:<span className="muted">No ratings</span>}
export function ProductCard({
  product: p,
  authenticated,
  initialSaved,
  publicView = false,
}: {
  product: Product;
  authenticated: boolean;
  initialSaved: boolean;
  publicView?: boolean;
}) {
  return (
    <article className="product-card">
      <div className="product-photo">
        <Link
          href={"/products/" + p.id}
          tabIndex={-1}
          aria-hidden="true"
        >
          <ProductImage src={p.image} alt={p.name} />
        </Link>
        {p.condition && <span className="condition">{p.condition}</span>}
        {publicView ? <PublicWishlistButton id={p.id} compact /> : (
        <WishlistButton
          id={p.id}
          compact
          authenticated={authenticated}
          initialSaved={initialSaved}
        />
        )}
      </div>

      <div className="product-info">
        <div className="product-meta">
          <span>{p.category}</span>
          <RatingDisplay rating={p.rating} />
        </div>
        <Link href={"/products/" + p.id} className="product-title">
          {p.name}
        </Link>
        <div className="seller">
          by {p.vendorName || vendorFor(p.vendor)?.name}
        </div>
        <div className="product-bottom">
          <PriceDisplay price={p.price} />
          <span className={p.stock ? "stock" : "muted"}>
            {p.stock ? "In stock" : "Sold out"}
          </span>
        </div>
      </div>
    </article>
  );
}

export function PublicProductGrid({ items }: { items: Product[] }) {
  return <div className="product-grid">{items.map(p =>
    <ProductCard key={p.id} product={p} authenticated={false} initialSaved={false} publicView />
  )}</div>;
}