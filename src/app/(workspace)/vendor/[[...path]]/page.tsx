import Link from "next/link";
import { notFound } from "next/navigation";
import { DashboardTitle, DashboardOverview } from "@/components/dashboard";
import { ListingForm, DeleteProductButton } from "@/components/listing-form";
import { requireApprovedVendor } from "@/lib/auth-guard";
import { database } from "@/lib/db";
import { DataTable } from "@/components/dashboard";
import { VendorOrderStatusForm } from "@/components/order-actions";
import { ReservationStatus } from "@/components/reservation-summary";
import { getVendorOrders, canVendorAdvance } from "@/lib/orders";
import { formatCents, formatDate } from "@/lib/format";

const money = (cents: number) =>
  "Rs. " + (cents / 100).toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

async function getFormCategories() {
  return database().category.findMany({
    orderBy: { name: "asc" },
    select: { path: true, name: true },
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;

  if (path.length === 1 && path[0] === "dashboard") {
    const { vendor } = await requireApprovedVendor();
    const [products, totals] = await Promise.all([
      database().product.findMany({
        where: { vendorId: vendor.id },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, title: true, stock: true, status: true },
      }),
      database().product.aggregate({
        where: { vendorId: vendor.id },
        _count: { _all: true },
        _sum: { stock: true },
      }),
    ]);
    return (
      <>
        <DashboardTitle role="vendor" title="Vendor dashboard" />
        <DashboardOverview
          cards={[["Listings", totals._count._all], ["Units in stock", totals._sum.stock ?? 0]]}
          heading="Recent listings"
          headers={["Product", "Stock", "Status"]}
          rows={products.map(p => [
            <Link key={p.id} href={`/vendor/products/${p.id}/edit`}>{p.title}</Link>,
            p.stock, p.status,
          ])}
        />
      </>
    );
  }

  if (path.length === 1 && path[0] === "orders") {
    const { vendor } = await requireApprovedVendor();
    const orders = await getVendorOrders(vendor.id);

    return (
      <>
        <DashboardTitle role="vendor" title="Customer Orders" />
        {orders.length === 0 ? (
          <section className="dashboard-panel panel">
            <h2>No customer orders yet</h2>
            <p>Orders containing your products will appear here.</p>
          </section>
        ) : (
          <DataTable
            headers={["Order ID", "Order date", "Customer name", "Customer email", "Products", "Total", "Status", "Actions"]}
            rows={orders.map((order) => {
              const items = order.items.filter((item) => item.product.vendor.id === vendor.id);
              const ownsAllItems = order.items.length > 0 && items.length === order.items.length;
              const canAdvance = canVendorAdvance(order.status, "CONFIRMED") ||
                canVendorAdvance(order.status, "COMPLETED");
              const vendorTotal = items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);

              return [
                order.id,
                formatDate(order.createdAt),
                order.buyer.name,
                order.buyer.email,
                items.length ? (
                  <ul key="products">
                    {items.map((item) => <li key={item.id}>{item.product.title} × {item.quantity}</li>)}
                  </ul>
                ) : "No items",
                ownsAllItems ? formatCents(order.totalCents) : formatCents(vendorTotal) + " (your items)",
                <ReservationStatus key="status" status={order.status} />,
                !ownsAllItems && order.items.length > 0 ? (
                  <span key="actions">This order contains products from multiple vendors and cannot be updated here.</span>
                ) : ownsAllItems && canAdvance ? (
                  <VendorOrderStatusForm key="actions" orderId={order.id} status={order.status} />
                ) : "—",
              ];
            })}
          />
        )}
      </>
    );
  }

  if (path.length === 1 && path[0] === "products") {
    const { vendor } = await requireApprovedVendor();

    const products = await database().product.findMany({
      where: { vendorId: vendor.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        priceCents: true,
        stock: true,
        status: true,
        category: { select: { name: true } },
      },
    });

    return (
      <>
        <DashboardTitle role="vendor" title="My products" />

        <div style={{ marginBottom: 20 }}>
          <Link className="button" href="/vendor/products/new">
            New product
          </Link>
        </div>

        {products.length === 0 ? (
          <section className="dashboard-panel panel">
            <h2>No products yet</h2>
            <p>Create your first product listing to start selling.</p>
          </section>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.title}</td>
                    <td>{product.category.name}</td>
                    <td>{money(product.priceCents)}</td>
                    <td>{product.stock}</td>
                    <td>{product.status}</td>
                    <td>
                      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <Link href={`/vendor/products/${product.id}/edit`}>
                          Edit
                        </Link>
                        <DeleteProductButton productId={product.id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </>
    );
  }

  if (
    path.length === 2 &&
    path[0] === "products" &&
    path[1] === "new"
  ) {
    await requireApprovedVendor();
    const categories = await getFormCategories();

    return (
      <>
        <DashboardTitle role="vendor" title="New product" />
        <ListingForm categories={categories} />
      </>
    );
  }

  if (
    path.length === 3 &&
    path[0] === "products" &&
    path[2] === "edit"
  ) {
    const { vendor } = await requireApprovedVendor();

    const product = await database().product.findFirst({
      where: {
        id: path[1],
        vendorId: vendor.id,
      },
      select: {
        id: true,
        title: true,
        description: true,
        priceCents: true,
        stock: true,
        status: true,
        category: { select: { path: true } },
        images: {
          orderBy: { position: "asc" },
          select: { url: true },
        },
      },
    });

    if (!product) notFound();

    const categories = await getFormCategories();

    return (
      <>
        <DashboardTitle role="vendor" title="Edit product" />
        <ListingForm
          categories={categories}
          product={{
            id: product.id,
            name: product.title,
            description: product.description,
            categoryPath: product.category.path,
            price: product.priceCents / 100,
            stock: product.stock,
            status: product.status,
            images: product.images.map((image) => image.url),
          }}
        />
      </>
    );
  }

  notFound();
}
