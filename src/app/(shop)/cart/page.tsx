import Link from "next/link";
import { requireRole } from "@/lib/auth-guard";
import { getBuyerCart } from "@/lib/cart";
import { Breadcrumbs, EmptyState } from "@/components/ui";
import { CartPanel } from "@/components/cart-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cart" };

export default async function Page() {
  const user = await requireRole("BUYER");
  const cart = await getBuyerCart(user.id);

  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: "Cart" }]} />
      <div className="page-title">
        <div className="eyebrow">RESERVATIONS</div>
        <h1>Your cart</h1>
        <p>Review quantities before you reserve items for campus pickup.</p>
      </div>
      {cart.items.length ? (
        <CartPanel items={cart.items} totalCents={cart.totalCents} />
      ) : (
        <EmptyState title="Your cart is empty">
          <p>Add a listing to start a campus reservation.</p>
          <Link className="button" href="/products">
            Browse products
          </Link>
        </EmptyState>
      )}
    </div>
  );
}
