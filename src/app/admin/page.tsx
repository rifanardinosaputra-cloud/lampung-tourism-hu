import Link from "next/link";
import { PortalShell } from "@/components/PortalShell";
import { formatUpdatedDate } from "@/components/DestinationCard";
import { getAdminNav, requirePortalUser } from "@/lib/portal-guard";
import {
  listAuditLogs,
  listDestinations,
  listSubmissions,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await requirePortalUser(["admin"]);
  const { items: allDests } = listDestinations({
    includeAllStatuses: true,
    limit: 50,
  });
  const submissions = listSubmissions({});
  const logs = listAuditLogs(6);

  const publishedCount = allDests.filter(
    (d) => d.publication_status === "published"
  ).length;
  const archivedCount = allDests.filter(
    (d) => d.publication_status === "archived"
  ).length;
  const pendingSubs = submissions.filter(
    (s) => s.status === "pending" || s.status === "needs_clarification"
  ).length;
  const rejectedSubs = submissions.filter(
    (s) => s.status === "rejected"
  ).length;

  // Dynamic Region Distribution
  const regionMap = new Map<string, number>();
  const categoryMap = new Map<string, number>();
  for (const d of allDests) {
    const rName = d.region_name || "Lainnya";
    const cName = d.category_name || "Lainnya";
    regionMap.set(rName, (regionMap.get(rName) || 0) + 1);
    categoryMap.set(cName, (categoryMap.get(cName) || 0) + 1);
  }
  const regionStats = [...regionMap.entries()].sort((a, b) => b[1] - a[1]);
  const categoryStats = [...categoryMap.entries()].sort((a, b) => b[1] - a[1]);
  const totalDests = Math.max(1, allDests.length);

  return (
    <PortalShell
      portalLabel="ADMIN PLATFORM"
      pageTitle="Dashboard Administrator"
      user={user}
      navItems={getAdminNav("/admin", pendingSubs)}
      headerRight={
        <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-success-container text-on-success-container font-label text-label-sm uppercase">
          SISTEM AKTIF
        </span>
      }
    >
      <div className="flex flex-col gap-8">
        {/* 5 Overview KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              TOTAL DESTINASI
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {allDests.length}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Terdaftar di basis data
            </span>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-1">
            <span className="font-label text-label-sm text-success uppercase">
              DITERBITKAN
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {publishedCount}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Tampil di publik
            </span>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-1">
            <span className="font-label text-label-sm text-warning uppercase">
              ANTREAN
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {pendingSubs}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Menunggu moderasi
            </span>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-1">
            <span className="font-label text-label-sm text-error uppercase">
              DITOLAK
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {rejectedSubs}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Dengan catatan revisi
            </span>
          </article>
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              DIARSIPKAN
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {archivedCount}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Tidak aktif publik
            </span>
          </article>
        </div>

        {/* Distribution Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-on-surface">
                Distribusi per Wilayah
              </h2>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                KABUPATEN / KOTA
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {regionStats.map(([name, count]) => (
                <div key={name}>
                  <div className="flex justify-between text-body-sm mb-1">
                    <span>{name}</span>
                    <span className="tabular-nums font-medium">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{
                        width: `${Math.round((count / totalDests) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-on-surface">
                Distribusi per Kategori
              </h2>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                KATEGORI
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {categoryStats.map(([name, count]) => (
                <div key={name}>
                  <div className="flex justify-between text-body-sm mb-1">
                    <span>{name}</span>
                    <span className="tabular-nums font-medium">{count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-tertiary"
                      style={{
                        width: `${Math.round((count / totalDests) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Recent Admin Activity */}
        <section className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
          <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-on-surface">
              Aktivitas Administratif Terbaru
            </h2>
            <Link
              href="/admin/aktivitas"
              className="font-body text-body-sm font-medium text-primary hover:text-tertiary"
            >
              Buka Log Audit →
            </Link>
          </div>
          <div className="divide-y divide-outline-variant">
            {logs.map((log) => (
              <div
                key={log.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <p className="font-body text-body-md text-on-surface">
                  <strong>{log.actor_name || "Sistem"}</strong> ·{" "}
                  <span className="font-label text-label-sm uppercase text-tertiary">
                    {log.action}
                  </span>{" "}
                  · <strong>{log.entity_label || log.entity_id}</strong>
                </p>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {formatUpdatedDate(log.created_at)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PortalShell>
  );
}
