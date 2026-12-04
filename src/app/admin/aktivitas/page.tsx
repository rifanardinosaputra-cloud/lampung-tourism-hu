import { PortalShell } from "@/components/PortalShell";
import { formatUpdatedDate } from "@/components/DestinationCard";
import { getAdminNav, requirePortalUser } from "@/lib/portal-guard";
import { listAuditLogs, listSubmissions } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const user = await requirePortalUser(["admin"]);
  const logs = listAuditLogs(100);
  const pendingCount = listSubmissions({}).filter(
    (s) => s.status === "pending" || s.status === "needs_clarification"
  ).length;

  return (
    <PortalShell
      portalLabel="ADMIN PLATFORM"
      pageTitle="Riwayat Aktivitas (Audit Log)"
      user={user}
      navItems={getAdminNav("/admin/aktivitas", pendingCount)}
      headerRight={
        <span className="font-label text-label-sm text-on-surface-variant uppercase">
          {logs.length} ENTRI TERCATAT
        </span>
      }
    >
      <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-outline-variant bg-surface text-on-surface-variant font-label text-label-sm uppercase">
              <th className="py-3.5 px-4">Waktu</th>
              <th className="py-3.5 px-4">Pengguna</th>
              <th className="py-3.5 px-4">Aksi</th>
              <th className="py-3.5 px-4">Entitas</th>
              <th className="py-3.5 px-4">Detail Perubahan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant text-body-sm">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-surface/60">
                <td className="py-3.5 px-4 font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                  {formatUpdatedDate(log.created_at)}
                </td>
                <td className="py-3.5 px-4 font-medium text-on-surface">
                  {log.actor_name || "Sistem"}{" "}
                  {log.actor_role ? `(${log.actor_role})` : ""}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-sm font-label text-label-sm uppercase ${
                      log.action.includes("REJECT") ||
                      log.action.includes("UNAUTHORIZED")
                        ? "bg-error-container text-on-error-container"
                        : log.action.includes("APPROVE") ||
                            log.action.includes("PUBLISH")
                          ? "bg-success-container text-on-success-container"
                          : "bg-warning-container text-on-warning-container"
                    }`}
                  >
                    {log.action}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  {log.entity_label || log.entity_id}
                </td>
                <td className="py-3.5 px-4 text-on-surface-variant font-label text-label-sm max-w-md truncate">
                  {log.after_data
                    ? JSON.stringify(log.after_data)
                    : log.before_data
                      ? JSON.stringify(log.before_data)
                      : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PortalShell>
  );
}
