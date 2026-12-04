import { PortalShell } from "@/components/PortalShell";
import { AdminUsersClient } from "@/components/AdminUsersClient";
import { getDb } from "@/lib/db";
import { getAdminNav, requirePortalUser } from "@/lib/portal-guard";
import { listDestinations, listSubmissions } from "@/lib/queries";
import type { UserRole, UserStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const user = await requirePortalUser(["admin"]);
  const db = getDb();

  const users = db
    .prepare(
      `SELECT id, full_name, email, role, status, created_at FROM users ORDER BY created_at DESC`
    )
    .all() as Array<{
    id: string;
    full_name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    created_at: string;
  }>;

  const assignments = db
    .prepare(
      `SELECT md.user_id, d.id as destination_id, d.name as destination_name
       FROM manager_destinations md
       JOIN destinations d ON md.destination_id = d.id`
    )
    .all() as Array<{
    user_id: string;
    destination_id: string;
    destination_name: string;
  }>;

  const hydrated = users.map((u) => ({
    ...u,
    assigned_destinations: assignments
      .filter((a) => a.user_id === u.id)
      .map((a) => ({
        destination_id: a.destination_id,
        destination_name: a.destination_name,
      })),
  }));

  const { items: allDestinations } = listDestinations({
    includeAllStatuses: true,
    limit: 50,
  });
  const pendingCount = listSubmissions({}).filter(
    (s) => s.status === "pending" || s.status === "needs_clarification"
  ).length;

  return (
    <PortalShell
      portalLabel="ADMIN PLATFORM"
      pageTitle="Manajemen Pengguna & Peran"
      user={user}
      navItems={getAdminNav("/admin/pengguna", pendingCount)}
    >
      <AdminUsersClient
        initialUsers={hydrated}
        allDestinations={allDestinations}
      />
    </PortalShell>
  );
}
