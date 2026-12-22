import { requireRole } from "@/lib/auth-guard";
import { DashboardLayout } from "@/components/dashboard";

export const dynamic = "force-dynamic";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole("BUYER");

  return (
    <DashboardLayout role="buyer" userName={user.name ?? user.email ?? "Buyer"}>
      {children}
    </DashboardLayout>
  );
}