"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { QuantitySelector } from "./widgets";
import {
  checkoutCart,
  removeCartItem,
  updateCartQuantity,
} from "@/app/(workspace)/account/cart-actions";
import { formatCents } from "@/lib/format";

export type CartLine = {
  id: string;
  productId: string;
  title: string;
  vendorName: string;
  priceCents: number;
  stock: number;
  quantity: number;
  available: boolean;
  exceedsStock: boolean;
};

export function CartPanel({
  items,
  totalCents,
  checkout = false,
}: {
  items: CartLine[];
  totalCents: number;
  checkout?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function changeQuantity(id: string, quantity: number) {
    startTransition(async () => {
      const result = await updateCartQuantity(id, quantity);
      setMessage(result.message);
      router.refresh();
    });
  }

  function remove(id: string) {
    if (!window.confirm("Remove this item from your cart?")) return;
    startTransition(async () => {
      const result = await removeCartItem(id);
      setMessage(result.message);
      router.refresh();
    });
  }

  function checkoutNow() {
    startTransition(async () => {
      const result = await checkoutCart();
      setMessage(result.message);
      if (result.success && result.orderIds?.[0]) {
        const query = result.orderIds
          .map((id) => "id=" + encodeURIComponent(id))
          .join("&");
        router.push("/checkout/confirmation?" + query);
        router.refresh();
      }
    });
  }

  const blocked = items.some((item) => !item.available || item.exceedsStock);

  return (
    <div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Vendor</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link href={"/products/" + item.productId}>{item.title}</Link>
                  {(!item.available || item.exceedsStock) && (
                    <p>This item needs to be updated before checkout.</p>
                  )}
                </td>
                <td>{item.vendorName}</td>
                <td>{formatCents(item.priceCents)}</td>
                <td>
                  <QuantitySelector
                    max={Math.max(1, item.stock)}
                    value={item.quantity}
                    onChange={(value) => changeQuantity(item.id, value)}
                  />
                </td>
                <td>{formatCents(item.priceCents * item.quantity)}</td>
                <td>
                  <button
                    type="button"
                    className="outline-button"
                    disabled={pending}
                    onClick={() => remove(item.id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="panel">
        <h2>Reservation total</h2>
        <p>
          <strong>{formatCents(totalCents)}</strong>
        </p>
        <p>
          Totals use current database prices. CampusMart reserves items for pickup and does not process payment.
        </p>
        {message && <p role="status">{message}</p>}
        <div className="detail-actions">
          {checkout ? (
            <button
              type="button"
              className="button"
              disabled={pending || items.length === 0 || blocked}
              onClick={checkoutNow}
            >
              {pending ? "Reserving..." : "Confirm reservation"}
            </button>
          ) : (
            <Link className="button" href="/checkout">
              Go to checkout
            </Link>
          )}
          <Link className="outline-button" href="/products">
            Continue browsing
          </Link>
        </div>
      </section>
    </div>
  );
}
