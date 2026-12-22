import Link from "next/link";
import { requireRole } from "@/lib/auth-guard";
import { getBuyerCart } from "@/lib/cart";
import { Breadcrumbs, EmptyState } from "@/components/ui";
import { CartPanel } from "@/components/cart-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout" };

export default async function Page() {
  const user = await requireRole("BUYER");
  const cart = await getBuyerCart(user.id);

  return (
    <div className="container page">
      <Breadcrumbs items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <div className="page-title">
        <div className="eyebrow">CAMPUS PICKUP</div>
        <h1>Confirm reservation</h1>
        <p>
          Stock is checked again when you confirm. Prices come from the database, not the browser.
          No payment is collected.
        </p>
      </div>
      {cart.items.length ? (
        <CartPanel items={cart.items} totalCents={cart.totalCents} checkout />
      ) : (
        <EmptyState title="Nothing to reserve">
          <p>Add products to your cart before checkout.</p>
          <Link className="button" href="/products">
            Browse products
          </Link>
        </EmptyState>
      )}
    </div>
  );
}
