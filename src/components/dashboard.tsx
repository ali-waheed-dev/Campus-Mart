import "./marketplace-polish.css";
import Link from "next/link";
import { LayoutDashboard, Package, ShoppingBag, Heart, Users, BarChart3, Plus, UserRound, ShoppingCart, Activity } from "lucide-react";
import { Logo, Breadcrumbs } from "./ui";
import { ActiveLink } from "./widgets";
import { LogoutButton } from "./logout-button";

export type Role = "buyer" | "vendor" | "admin";

const navigation = {
  buyer: [
    ["Overview", "/account"],
    ["Orders", "/account/orders"],
    ["Wishlist", "/account/wishlist"],
    ["Cart", "/cart"],
    ["Account", "/account/profile"],
  ],
  vendor: [
    ["Overview", "/vendor/dashboard"],
    ["Products", "/vendor/products"],
    ["New product", "/vendor/products/new"],
    ["Orders", "/vendor/orders"],
  ],
  admin: [
    ["Overview", "/admin"],
    ["Vendors", "/admin/vendors"],
    ["Users", "/admin/users"],
    ["Products", "/admin/products"],
    ["Orders", "/admin/orders"],
    ["Reports", "/admin/reports"],
  ],
};

const icons = {
  Overview: LayoutDashboard,
  Orders: ShoppingBag,
  Wishlist: Heart,
  Products: Package,
  "New product": Plus,
  Vendors: Users,
  Users: Users,
  Reports: BarChart3,
  Account: UserRound,
  Cart: ShoppingCart,
};

export function DashboardLayout({
  role,
  userName,
  children,
}: {
  role: Role;
  userName: string;
  children: React.ReactNode;
}) {
  const displayRole = role[0].toUpperCase() + role.slice(1);
  const initial = userName.trim().charAt(0).toUpperCase() || displayRole[0];

  return (
    <div className="dashboard workspace-ui">
      <aside className="dashboard-side">
        <Logo />
        <div className="workspace-nav-label">Workspace</div>
        <nav aria-label={role + " dashboard"}>
          {navigation[role].map(([label, href]) => {
            const Icon = icons[label as keyof typeof icons] || Package;

            return (
              <ActiveLink key={href} href={href}>
                <Icon size={18} />
                {label}
              </ActiveLink>
            );
          })}
          <Link href="/products">Marketplace</Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <strong>CampusMart workspace</strong>

          <div className="profile-chip">
            <span className="profile-initial">{initial}</span>
            <span>{userName} · {displayRole}</span>
            <LogoutButton />
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}

export function DashboardTitle({ role, title }: { role: Role; title: string }) {
  return (
    <>
      <Breadcrumbs
        items={[
          {
            label: role[0].toUpperCase() + role.slice(1),
            href:
              role === "buyer"
                ? "/account"
                : role === "vendor"
                  ? "/vendor/dashboard"
                  : "/admin",
          },
          { label: title },
        ]}
      />
      <div className="page-title">
        <h1>{title}</h1>
        <p>Live workspace data from your CampusMart account.</p>
      </div>
    </>
  );
}

export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <article className="stat-card">
      <span className="stat-card-icon" aria-hidden="true"><Activity size={18} /></span>
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  );
}

export function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: (string | React.ReactNode)[][];
}) {
  if (!rows.length) {
    return <div className="workspace-empty"><strong>No records to show yet</strong><p>New records will appear here when available.</p></div>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((value, cell) => (
                <td key={cell} data-label={headers[cell]}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DashboardOverview({
  cards,
  heading,
  headers,
  rows,
}: {
  cards: [string, string | number][];
  heading: string;
  headers: string[];
  rows: (string | React.ReactNode)[][];
}) {
  return (
    <>
      <div className="stats-grid">
        {cards.map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </div>
      <section className="dashboard-panel panel">
        <h2 style={{ fontSize: 24, marginBottom: 10 }}>{heading}</h2>
        <DataTable headers={headers} rows={rows} />
      </section>
    </>
  );
}
