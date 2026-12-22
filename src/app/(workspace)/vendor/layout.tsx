import { requireRole } from "@/lib/auth-guard";
import { database } from "@/lib/db";
import { DashboardLayout } from "@/components/dashboard";

export const dynamic = "force-dynamic";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole("VENDOR");

  const vendors = await database().vendor.findMany({
    where: { ownerId: user.id },
    select: { status: true },
  });

  if (vendors.some((vendor) => vendor.status === "APPROVED")) {
    return (
      <DashboardLayout
        role="vendor"
        userName={user.name ?? user.email ?? "Vendor"}
      >
        {children}
      </DashboardLayout>
    );
  }

  const hasPending = vendors.some(
    (vendor) => vendor.status === "PENDING"
  );

  const title = hasPending
    ? "Vendor approval pending"
    : vendors.length > 0
      ? "Vendor access suspended"
      : "Vendor profile not found";

  const message = hasPending
    ? "Your vendor application is awaiting administrator approval."
    : vendors.length > 0
      ? "Your vendor access is currently suspended. Please contact the administrator."
      : "No vendor profile is associated with this account.";

  return (
    <main className="auth-layout">
      <section className="auth-card">
        <h1>{title}</h1>
        <p>{message}</p>
      </section>
    </main>
  );
}