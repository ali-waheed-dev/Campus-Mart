import { notFound } from "next/navigation";
import Link from "next/link";
import { DashboardTitle, DashboardOverview, DataTable } from "@/components/dashboard";
import { SavedProducts } from "@/components/wishlist";
import { NameForm, PasswordForm, VendorApplyForm } from "@/components/profile-forms";
import { ReservationSummary, ReservationStatus } from "@/components/reservation-summary";
import { CancelReservationButton } from "@/components/order-actions";
import { requireRole } from "@/lib/auth-guard";
import { getWishlistProducts } from "@/lib/marketplace";
import { database } from "@/lib/db";
import {
  canBuyerCancel,
  getBuyerDashboardStats,
  getBuyerOrder,
  getBuyerOrders,
  orderVendorName,
} from "@/lib/orders";
import { formatCents, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

function orderRows(
  orders: Awaited<ReturnType<typeof getBuyerOrders>>,
) {
  return orders.map((order) => [
    <Link key={order.id} href={"/account/orders/" + order.id}>
      {order.id}
    </Link>,
    formatDate(order.createdAt),
    order.items.map((item) => item.product.title).join(", "),
    orderVendorName(order),
    formatCents(order.totalCents),
    <ReservationStatus key="status" status={order.status}/>,
  ]);
}

export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const user = await requireRole("BUYER");
  const { path = [] } = await params;

  if (!path.length) {
    const stats = await getBuyerDashboardStats(user.id);

    return (
      <>
        <DashboardTitle role="buyer" title="Buyer overview" />
        <DashboardOverview
          cards={[
            ["Reservations", stats.total],
            ["Active", stats.active],
            ["Completed", stats.completed],
            ["Wishlist", stats.wishlistCount],
          ]}
          heading="Recent reservations"
          headers={["Order", "Date", "Products", "Vendor", "Total", "Status"]}
          rows={orderRows(stats.recent)}
        />
        <div className="detail-actions">
          <Link className="button" href="/products">
            Browse products
          </Link>
          <Link className="outline-button" href="/account/wishlist">
            Open wishlist
          </Link>
        </div>
      </>
    );
  }

  if (path.length === 1 && path[0] === "orders") {
    const orders = await getBuyerOrders(user.id);

    return (
      <>
        <DashboardTitle role="buyer" title="My orders" />
        <DataTable
          headers={["Order", "Date", "Products", "Vendor", "Total", "Status"]}
          rows={orderRows(orders)}
        />
      </>
    );
  }

  if (path.length === 1 && path[0] === "wishlist") {
    const products = await getWishlistProducts(user.id);

    return (
      <>
        <DashboardTitle role="buyer" title="My wishlist" />
        <SavedProducts products={products} />
      </>
    );
  }

  if (path.length === 1 && path[0] === "profile") {
    const profile = await database().user.findUnique({
      where: { id: user.id },
      select: {
        name: true,
        email: true,
        vendors: { select: { status: true, name: true }, take: 1 },
      },
    });

    if (!profile) notFound();

    const vendor = profile.vendors[0];

    return (
      <>
        <DashboardTitle role="buyer" title="Account" />
        <section className="panel">
          <h2>Profile</h2>
          <p>{profile.email}</p>
        </section>
        <NameForm name={profile.name} />
        <PasswordForm />
        {vendor ? (
          <section className="panel">
            <h3>Vendor application</h3>
            <p>
              {vendor.name} is currently {vendor.status.toLowerCase()}.
            </p>
          </section>
        ) : (
          <VendorApplyForm />
        )}
      </>
    );
  }

  if (path.length === 2 && path[0] === "orders") {
    const order = await getBuyerOrder(user.id, path[1]);
    if (!order) notFound();

    return (
      <>
        <DashboardTitle role="buyer" title="Reservation details" />
        <ReservationSummary order={order}/>
        {canBuyerCancel(order.status) && <CancelReservationButton orderId={order.id} />}
        <Link className="text-link" href="/account/orders">
          Back to orders
        </Link>
      </>
    );
  }

  notFound();
}
