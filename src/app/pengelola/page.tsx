import Link from "next/link";
import { PortalShell } from "@/components/PortalShell";
import { SafeImage } from "@/components/SafeImage";
import { formatUpdatedDate } from "@/components/DestinationCard";
import { getManagerNav, requirePortalUser } from "@/lib/portal-guard";
import {
  getManagerAssignedDestinations,
  listSubmissions,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

function SubmissionBadge({ status }: { status: string }) {
  if (status === "approved") {
    return (
      <span className="px-2.5 py-1 rounded-sm bg-success-container text-on-success-container font-label text-label-sm uppercase shrink-0">
        Disetujui
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="px-2.5 py-1 rounded-sm bg-error-container text-on-error-container font-label text-label-sm uppercase shrink-0">
        Ditolak
      </span>
    );
  }
  if (status === "needs_clarification") {
    return (
      <span className="px-2.5 py-1 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm uppercase shrink-0">
        Perlu Klarifikasi
      </span>
    );
  }
  if (status === "draft") {
    return (
      <span className="px-2.5 py-1 rounded-sm bg-surface-container text-on-surface-variant font-label text-label-sm uppercase shrink-0">
        Draft
      </span>
    );
  }
  return (
    <span className="px-2.5 py-1 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm uppercase shrink-0">
      Menunggu Verifikasi
    </span>
  );
}

export default async function ManagerDashboardPage() {
  const user = await requirePortalUser(["manager", "admin"]);
  const assigned = getManagerAssignedDestinations(user.id);
  const submissions = listSubmissions({ submittedBy: user.id });

  const draftCount = submissions.filter((s) => s.status === "draft").length;
  const pendingCount = submissions.filter(
    (s) => s.status === "pending" || s.status === "needs_clarification"
  ).length;
  const approvedCount = submissions.filter(
    (s) => s.status === "approved"
  ).length;
  const rejectedCount = submissions.filter(
    (s) => s.status === "rejected"
  ).length;

  return (
    <PortalShell
      portalLabel="PORTAL PENGELOLA"
      pageTitle="Dashboard Pengelola"
      user={user}
      navItems={getManagerNav("/pengelola")}
    >
      <div className="flex flex-col gap-8">
        {/* Notice Banner */}
        <div className="rounded-md bg-surface-container-lowest border border-outline-variant p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span
              className="material-symbols-outlined text-tertiary mt-0.5"
              aria-hidden="true"
            >
              info
            </span>
            <div>
              <p className="font-body text-body-md font-medium text-on-surface">
                Ringkasan Akun Pengelola
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Anda hanya dapat mengelola destinasi yang ditugaskan ke akun
                Anda. Setiap pembaruan memerlukan persetujuan administrator
                sebelum tampil di situs publik.
              </p>
            </div>
          </div>
          <Link
            href="/pengelola/ajukan"
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg shrink-0"
          >
            <span
              className="material-symbols-outlined text-body-lg"
              aria-hidden="true"
            >
              add
            </span>
            <span>Ajukan Pembaruan</span>
          </Link>
        </div>

        {/* 5 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-2">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              DITUGASKAN
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {assigned.length}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Total destinasi Anda
            </span>
          </article>

          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-2">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              DRAFT
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {draftCount}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Belum diajukan
            </span>
          </article>

          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-2">
            <span className="font-label text-label-sm text-warning uppercase">
              MENUNGGU
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {pendingCount}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Menunggu verifikasi
            </span>
          </article>

          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-2">
            <span className="font-label text-label-sm text-success uppercase">
              DISETUJUI
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {approvedCount}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Telah diterbitkan
            </span>
          </article>

          <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-2">
            <span className="font-label text-label-sm text-error uppercase">
              DITOLAK
            </span>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {rejectedCount}
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              Perlu revisi
            </span>
          </article>
        </div>

        {/* Recent Submissions & Assigned Destinations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-on-surface">
                Aktivitas Pengajuan Terbaru
              </h2>
              <Link
                href="/pengelola/riwayat"
                className="font-body text-body-sm font-medium text-primary hover:text-tertiary"
              >
                Lihat Semua →
              </Link>
            </div>
            <div className="divide-y divide-outline-variant">
              {submissions.slice(0, 5).map((sub) => (
                <div
                  key={sub.id}
                  className="px-6 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-body text-body-md font-medium text-on-surface truncate">
                      {sub.title}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Diajukan {formatUpdatedDate(sub.submitted_at)}
                      {sub.review_note ? ` · ${sub.review_note}` : ""}
                    </p>
                  </div>
                  <SubmissionBadge status={sub.status} />
                </div>
              ))}
              {submissions.length === 0 && (
                <p className="px-6 py-8 text-center font-body text-body-sm text-on-surface-variant">
                  Belum ada pengajuan pembaruan.
                </p>
              )}
            </div>
          </section>

          <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-on-surface">
                Destinasi Ditugaskan
              </h2>
              <Link
                href="/pengelola/destinasi"
                className="font-body text-body-sm font-medium text-primary hover:text-tertiary"
              >
                Kelola →
              </Link>
            </div>
            <div className="p-6 flex flex-col gap-4">
              {assigned.map((dest) => (
                <div
                  key={dest.id}
                  className="flex items-center gap-4 p-3 rounded border border-outline-variant bg-surface"
                >
                  <SafeImage
                    src={dest.primary_image}
                    alt={dest.name}
                    className="w-16 h-12 rounded object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-headline text-title-md text-on-surface truncate">
                      {dest.name}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {dest.category_name} · {dest.region_name}
                    </p>
                  </div>
                  <Link
                    href={`/pengelola/ajukan?destId=${dest.id}`}
                    className="px-2.5 py-1 rounded bg-primary text-on-primary font-label text-label-sm uppercase hover:bg-primary-container"
                  >
                    Perbarui
                  </Link>
                </div>
              ))}
              {assigned.length === 0 && (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Belum ada destinasi yang ditugaskan ke akun ini.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </PortalShell>
  );
}
