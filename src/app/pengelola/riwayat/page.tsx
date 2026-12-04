import { PortalShell } from "@/components/PortalShell";
import { ManagerHistoryClient } from "@/components/ManagerHistoryClient";
import { getManagerNav, requirePortalUser } from "@/lib/portal-guard";
import { listSubmissions } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ManagerHistoryPage() {
  const user = await requirePortalUser(["manager", "admin"]);
  const submissions = listSubmissions({ submittedBy: user.id });

  return (
    <PortalShell
      portalLabel="PORTAL PENGELOLA"
      pageTitle="Riwayat Pengajuan"
      user={user}
      navItems={getManagerNav("/pengelola/riwayat")}
    >
      <ManagerHistoryClient initialSubmissions={submissions} />
    </PortalShell>
  );
}
