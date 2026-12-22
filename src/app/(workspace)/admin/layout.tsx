import { requireRole } from "@/lib/auth-guard";
import { DashboardLayout } from "@/components/dashboard";

export const dynamic = "force-dynamic";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole("ADMIN");

  return (
    <DashboardLayout role="admin" userName={user.name ?? user.email ?? "Admin"}>
      {children}
    </DashboardLayout>
  );
}