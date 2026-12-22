import Link from "next/link";
import { CheckCircle2, Clock3, CircleCheck, CircleX } from "lucide-react";
import type { OrderStatus } from "@/generated/prisma/client";
import type { BuyerOrder } from "@/lib/orders";
import { formatCents, formatDate } from "@/lib/format";

const statuses = {
  RESERVED: { label: "Reservation Confirmed", tone: "reserved", icon: CheckCircle2 },
  CONFIRMED: { label: "Confirmed by Vendor", tone: "confirmed", icon: Clock3 },
  COMPLETED: { label: "Completed", tone: "completed", icon: CircleCheck },
  CANCELLED: { label: "Cancelled", tone: "cancelled", icon: CircleX },
} satisfies Record<OrderStatus, { label: string; tone: string; icon: typeof CheckCircle2 }>;

export function ReservationStatus({ status }: { status: OrderStatus }) {
  const { label, tone, icon: Icon } = statuses[status];
  return <span className={"reservation-status " + tone}><Icon size={15} aria-hidden="true"/>{label}</span>;
}

export function ReservationSummary({ order }: { order: BuyerOrder }) {
  const vendors = [...new Set(order.items.map(item => item.product.vendor.name))];
  return <section className="reservation-summary" aria-label={"Reservation " + order.id}>
    <div className="reservation-summary-head">
      <div><div className="reservation-overline">CAMPUS PICKUP</div><h2>Reservation summary</h2></div>
      <ReservationStatus status={order.status}/>
    </div>
    <dl className="reservation-facts">
      <div><dt>Order ID</dt><dd className="reservation-id">{order.id}</dd></div>
      <div><dt>Order date</dt><dd>{formatDate(order.createdAt)}</dd></div>
      <div><dt>Vendor / store</dt><dd>{vendors.join(", ") || "—"}</dd></div>
    </dl>
    <h3 className="reservation-items-title">Reserved items</h3>
    <ul className="reservation-items">
      {order.items.map(item => <li key={item.id} className="reservation-item">
        <div className="reservation-product"><Link href={"/products/" + item.product.id}>{item.product.title}</Link>
          <span>{item.product.vendor.name}</span></div>
        <div><small>Quantity</small><strong>{item.quantity}</strong></div>
        <div><small>Unit price</small><strong>{formatCents(item.unitPriceCents)}</strong></div>
        <div><small>Subtotal</small><strong>{formatCents(item.unitPriceCents * item.quantity)}</strong></div>
      </li>)}
    </ul>
    <div className="reservation-total"><span>Order total</span><strong>{formatCents(order.totalCents)} <small>PKR</small></strong></div>
  </section>;
}

