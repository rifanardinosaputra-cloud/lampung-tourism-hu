import { PortalShell } from "@/components/PortalShell";
import { SubmissionFormClient } from "@/components/SubmissionFormClient";
import { getManagerNav, requirePortalUser } from "@/lib/portal-guard";
import {
  getManagerAssignedDestinations,
  listCategories,
  listRegions,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ManagerSubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ destId?: string }>;
}) {
  const sp = await searchParams;
  const user = await requirePortalUser(["manager", "admin"]);
  const assigned = getManagerAssignedDestinations(user.id);
  const categories = listCategories(true);
  const regions = listRegions();

  return (
    <PortalShell
      portalLabel="PORTAL PENGELOLA"
      pageTitle="Ajukan Pembaruan Destinasi"
      user={user}
      navItems={getManagerNav("/pengelola/ajukan")}
    >
      <SubmissionFormClient
        assignedDestinations={assigned}
        categories={categories}
        regions={regions}
        initialDestId={sp.destId}
      />
    </PortalShell>
  );
}
