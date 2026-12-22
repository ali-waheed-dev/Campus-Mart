import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Wallet } from "lucide-react";
import { requireRole } from "@/lib/auth-guard";
import { getBuyerOrder } from "@/lib/orders";
import { Breadcrumbs } from "@/components/ui";
import { ReservationSummary } from "@/components/reservation-summary";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reservation confirmation" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const user = await requireRole("BUYER");
  const params = await searchParams;
  const ids = (Array.isArray(params.id) ? params.id : [params.id])
    .filter((id): id is string => Boolean(id)).slice(0, 20);
  if (!ids.length) notFound();
  const orders = (await Promise.all(ids.map(id => getBuyerOrder(user.id, id))))
    .filter((order): order is NonNullable<typeof order> => Boolean(order));
  if (!orders.length) notFound();
  const active = orders.every(order => order.status === "RESERVED" || order.status === "CONFIRMED");
  return <div className="container page reservation-page">
    <Breadcrumbs items={[{ label: "My orders", href: "/account/orders" }, { label: "Confirmation" }]}/>
    <header className="reservation-hero">
      <div className="reservation-hero-icon"><CheckCircle2 size={30} aria-hidden="true"/></div>
      <div><div className="reservation-overline">CAMPUSMART RESERVATIONS</div>
        <h1>{active ? "Your order is reserved!" : "Reservation details"}</h1>
        <p>{active ? "Your items have been successfully reserved for campus pickup. Please contact the vendor to arrange collection." : "Review the current status and details of your reservation below."}</p>
      </div>
    </header>
    <div className="reservation-payment"><Wallet size={20} aria-hidden="true"/>
      <p>Payment has not been collected. Please pay the vendor during pickup.</p>
    </div>
    <div className="reservation-stack">{orders.map(order => <div key={order.id}>
      <ReservationSummary order={order}/>
      <Link className="outline-button reservation-detail-link" href={"/account/orders/" + order.id}>View Reservation Details</Link>
    </div>)}</div>
    <nav className="detail-actions reservation-nav" aria-label="Reservation navigation">
      <Link className="button" href="/account/orders">My Orders</Link>
      <Link className="outline-button" href="/products">Continue Browsing</Link>
    </nav>
  </div>;
}

