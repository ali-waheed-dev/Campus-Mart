import { ActivityChart } from "@/components/activity-chart";
import { notFound } from "next/navigation";
import Link from "next/link";
import { VendorStatusButtons } from "@/components/admin-forms";
import { DashboardTitle, DashboardOverview, DataTable, StatCard } from "@/components/dashboard";
import { database } from "@/lib/db";
import { formatCents, formatDate, orderStatusLabel } from "@/lib/format";
import { getAdminReports, getAdminVendorDirectory } from "@/lib/reports";

export default async function Page({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  if (!path.length) {
    const db = database();
    const [vendorCount, productCount, orderCount, recentVendors] = await Promise.all([
      db.vendor.count(), db.product.count(), db.order.count(),
      db.vendor.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: { slug: true, name: true, status: true } })
    ]);
    return <><DashboardTitle role="admin" title="Admin overview"/>
      <DashboardOverview cards={[["Vendors", vendorCount], ["Products", productCount], ["Orders", orderCount]]}
        heading="Recent vendors" headers={["Vendor", "Status", "Store"]}
        rows={recentVendors.map(v => [v.name, v.status, <Link key={v.slug} href={"/vendors/" + v.slug}>View store</Link>])}/>
    </>;
  }
  if (path.length === 1 && path[0] === "vendors") {
  const vendors = await getAdminVendorDirectory();

  return (
    <>
      <DashboardTitle role="admin" title="Vendor directory" />
      <DataTable
        headers={[
          "Store",
          "Owner",
          "Email",
          "Categories",
          "Status",
          "Application date",
          "Public store",
          "Actions",
        ]}
        rows={vendors.map((v) => [
          v.name,
          v.owner.name,
          v.owner.email,
          v.categories.join(", ") || "No listed categories",
          <span
            key={`status-${v.id}`}
            className={"vendor-status vendor-status-" + v.status.toLowerCase()}
          >
            {v.status}
          </span>,
          formatDate(v.createdAt),
          v.status === "APPROVED" ? (
            <Link key={`store-${v.id}`} href={"/vendors/" + v.slug}>
              View store
            </Link>
          ) : (
            "Not public"
          ),
          <VendorStatusButtons
            key={`actions-${v.id}`}
            vendorId={v.id}
            status={v.status}
          />,
        ])}
      />
    </>
  );
}
  if (path.length === 1 && path[0] === "users") {
    const users = await database().user.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 100,
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true }
    });
    return <><DashboardTitle role="admin" title="User directory"/>
      <p>Most recent 100 accounts.</p>
      <DataTable headers={["Name", "Email", "Role", "Account status", "Registered"]}
        rows={users.map(u => [u.name, u.email, u.role, u.isActive ? "Active" : "Inactive", formatDate(u.createdAt)])}/>
    </>;
  }
  if (path.length === 1 && path[0] === "products") {
    const products = await database().product.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 100,
      select: { id: true, title: true, vendor: { select: { name: true } },
        category: { select: { name: true } }, priceCents: true, stock: true, status: true, createdAt: true }
    });
    return <><DashboardTitle role="admin" title="Product directory"/>
      <p>Most recent 100 products.</p>
      <DataTable headers={["Product", "Vendor", "Category", "Price", "Stock", "Status", "Created"]}
        rows={products.map(p => [
          p.status === "PUBLISHED" ? <Link key={p.id} href={"/products/" + p.id}>{p.title}</Link> : p.title,
          p.vendor.name, p.category.name, formatCents(p.priceCents), p.stock, p.status, formatDate(p.createdAt)
        ])}/>
    </>;
  }
  if (path.length === 1 && path[0] === "orders") {
    const orders = await database().order.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 100,
      select: { id: true, buyer: { select: { name: true } }, totalCents: true, status: true, createdAt: true }
    });
    return <><DashboardTitle role="admin" title="Order directory"/>
      <p>Most recent 100 orders.</p>
      <DataTable headers={["Order ID", "Buyer", "Total", "Status", "Created"]}
        rows={orders.map(o => [o.id, o.buyer.name, formatCents(o.totalCents), orderStatusLabel(o.status), formatDate(o.createdAt)])}/>
    </>;
  }
  if (path.length === 1 && path[0] === "reports") {
    const report = await getAdminReports();
    return <><DashboardTitle role="admin" title="Marketplace reports"/>
      <div className="stats-grid">
        <StatCard label="Completed revenue" value={formatCents(report.revenueCents)}/>
        <StatCard label="Completed sales" value={report.completedCount}/>
        <StatCard label="Total vendors" value={report.vendorCount}/>
        <StatCard label="Total orders" value={report.orderCount}/>
        <StatCard label="Pending orders" value={report.pendingCount}/>
        <StatCard label="Cancelled orders" value={report.cancelledCount}/>
      </div>
      <section className="panel"><h2 style={{fontSize:24}}>Monthly order activity</h2>
        <ActivityChart activity={report.activity}/>
      </section>
    </>;
  }
  notFound();
}
