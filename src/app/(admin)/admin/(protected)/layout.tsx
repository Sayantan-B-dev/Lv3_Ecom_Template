import { AdminRail } from "@/components/admin/AdminRail";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { requireAdmin } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="admin-shell">
      <AdminRail />
      <main className="admin-main">
        <AdminTopbar />
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
