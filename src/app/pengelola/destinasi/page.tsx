import Link from "next/link";
import { PortalShell } from "@/components/PortalShell";
import { SafeImage } from "@/components/SafeImage";
import { VerificationBadge } from "@/components/VerificationBadge";
import { formatUpdatedDate } from "@/components/DestinationCard";
import { getManagerNav, requirePortalUser } from "@/lib/portal-guard";
import { getManagerAssignedDestinations } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ManagerDestinationsPage() {
  const user = await requirePortalUser(["manager", "admin"]);
  const assigned = getManagerAssignedDestinations(user.id);

  return (
    <PortalShell
      portalLabel="PORTAL PENGELOLA"
      pageTitle="Destinasi Saya"
      user={user}
      navItems={getManagerNav("/pengelola/destinasi")}
      headerRight={
        <Link
          href="/pengelola/ajukan"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-body-sm font-medium"
        >
          <span className="material-symbols-outlined text-body-md">add</span>
          <span>Ajukan Destinasi Baru</span>
        </Link>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 text-body-sm text-on-surface-variant">
          Daftar berikut menampilkan destinasi yang berada di bawah kewenangan
          pengelolaan akun <strong>{user.full_name}</strong> (PRD Aturan Bisnis
          8).
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assigned.map((dest) => (
            <article
              key={dest.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] bg-surface-container overflow-hidden relative">
                  <SafeImage
                    src={dest.primary_image}
                    alt={dest.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
                    {dest.category_name}
                  </span>
                </div>
                <div className="p-5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      {dest.region_name}
                    </span>
                    <VerificationBadge status={dest.verification_status} />
                  </div>
                  <h2 className="font-headline text-title-lg text-on-surface">
                    {dest.name}
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {dest.short_description}
                  </p>
                  <p className="font-label text-label-sm text-on-surface-variant mt-1">
                    Terakhir diperbarui: {formatUpdatedDate(dest.updated_at)}
                  </p>
                </div>
              </div>
              <footer className="px-5 py-3.5 border-t border-outline-variant bg-surface flex items-center justify-between gap-3">
                <Link
                  href={`/destinasi/${dest.slug}`}
                  className="font-body text-body-sm font-medium text-primary hover:underline"
                >
                  Lihat Halaman Publik
                </Link>
                <Link
                  href={`/pengelola/ajukan?destId=${dest.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-body-sm font-medium"
                >
                  <span className="material-symbols-outlined text-body-md">
                    edit_document
                  </span>
                  <span>Ajukan Pembaruan</span>
                </Link>
              </footer>
            </article>
          ))}
        </div>

        {assigned.length === 0 && (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-tertiary">
              place
            </span>
            <p className="font-headline text-title-lg text-on-surface">
              Belum ada destinasi ditugaskan
            </p>
            <p className="font-body text-body-sm text-on-surface-variant max-w-md">
              Hubungi administrator untuk menugaskan destinasi atau ajukan usulan
              destinasi baru.
            </p>
            <Link
              href="/pengelola/ajukan"
              className="mt-2 px-4 py-2 rounded bg-primary text-on-primary font-body text-body-sm"
            >
              Ajukan Destinasi Baru
            </Link>
          </div>
        )}
      </div>
    </PortalShell>
  );
}
