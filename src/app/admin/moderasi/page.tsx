import { PortalShell } from "@/components/PortalShell";
import { AdminModerationClient } from "@/components/AdminModerationClient";
import { getAdminNav, requirePortalUser } from "@/lib/portal-guard";
import { listDestinations, listSubmissions } from "@/lib/queries";
import type { Destination } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminModerationPage() {
  const user = await requirePortalUser(["admin"]);
  const submissions = listSubmissions({});
  const { items: dests } = listDestinations({
    includeAllStatuses: true,
    limit: 50,
  });

  const destinationsById: Record<string, Destination> = {};
  for (const d of dests) {
    destinationsById[d.id] = d;
  }

  const pendingCount = submissions.filter(
    (s) => s.status === "pending" || s.status === "needs_clarification"
  ).length;

  return (
    <PortalShell
      portalLabel="ADMIN PLATFORM"
      pageTitle="Moderasi Pengajuan Pembaruan"
      user={user}
      navItems={getAdminNav("/admin/moderasi", pendingCount)}
      headerRight={
        <span className="px-2.5 py-1 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm uppercase">
          {pendingCount} MENUNGGU TINJAUAN
        </span>
      }
    >
      <AdminModerationClient
        initialSubmissions={submissions}
        destinationsById={destinationsById}
      />
    </PortalShell>
  );
}
