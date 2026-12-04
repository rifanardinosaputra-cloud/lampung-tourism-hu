import { PortalShell } from "@/components/PortalShell";
import { AdminDestinationsClient } from "@/components/AdminDestinationsClient";
import { getAdminNav, requirePortalUser } from "@/lib/portal-guard";
import {
  listCategories,
  listDestinations,
  listRegions,
  listSubmissions,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminDestinationsPage() {
  const user = await requirePortalUser(["admin"]);
  const { items } = listDestinations({ includeAllStatuses: true, limit: 50 });
  const categories = listCategories(false);
  const regions = listRegions();
  const pendingCount = listSubmissions({}).filter(
    (s) => s.status === "pending" || s.status === "needs_clarification"
  ).length;

  return (
    <PortalShell
      portalLabel="ADMIN PLATFORM"
      pageTitle="Manajemen Data Destinasi"
      user={user}
      navItems={getAdminNav("/admin/destinasi", pendingCount)}
    >
      <AdminDestinationsClient
        initialDestinations={items}
        categories={categories}
        regions={regions}
      />
    </PortalShell>
  );
}
