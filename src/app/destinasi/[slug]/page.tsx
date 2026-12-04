import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SafeImage } from "@/components/SafeImage";
import { VerificationBadge } from "@/components/VerificationBadge";
import { PhotoGallery } from "@/components/PhotoGallery";
import { InteractiveMap } from "@/components/InteractiveMap";
import { DestinationCard, formatUpdatedDate } from "@/components/DestinationCard";
import { getCurrentUser } from "@/lib/auth";
import { isValidLampungCoordinate } from "@/lib/crypto";
import {
  getDestinationBySlug,
  getRelatedDestinations,
  isNeedsReviewByAge,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

function formatPriceRange(min: number | null, max: number | null): string {
  if (min === null && max === null) {
    return "Informasi harga belum tersedia.";
  }
  const fmt = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });
  if (min !== null && max !== null && min !== max) {
    return `${fmt.format(min)} – ${fmt.format(max)}`;
  }
  return fmt.format(min ?? max ?? 0);
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const dest = getDestinationBySlug(slug, false);

  if (!dest) {
    notFound();
  }

  const related = getRelatedDestinations(
    dest.id,
    dest.region_id,
    dest.category_id
  );
  const hasValidCoords = isValidLampungCoordinate(
    dest.latitude,
    dest.longitude
  );
  const primarySource = dest.sources?.[0];
  const staleData = isNeedsReviewByAge(dest.last_verified_at);

  return (
    <>
      <Navbar active="direktori" user={user} />

      <main className="min-h-screen">
        {/* HERO BANNER */}
        <section className="relative min-h-[420px] flex items-end py-14 overflow-hidden bg-primary">
          <SafeImage
            src={dest.primary_image}
            alt={`${dest.name} di ${dest.region_name}`}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/75 to-primary/50" />

          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full flex flex-col gap-5">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 font-label text-label-md text-surface-container uppercase"
            >
              <Link href="/" className="hover:text-lime-accent">
                Beranda
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/direktori" className="hover:text-lime-accent">
                Jelajahi Wisata
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-lime-accent">{dest.name}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
                {dest.category_name}
              </span>
              <span className="px-2.5 py-1 rounded-sm bg-primary/80 border border-on-primary/25 text-on-primary font-label text-label-md uppercase">
                {dest.region_name}
              </span>
              <VerificationBadge status={dest.verification_status} />
            </div>

            <h1 className="font-headline text-display-xl-mobile md:text-display-lg text-on-primary">
              {dest.name}
            </h1>

            <p className="font-body text-body-lg text-on-primary max-w-2xl">
              {dest.short_description}
            </p>
          </div>
        </section>

        {/* MAIN CONTENT & SIDEBAR */}
        <section className="py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-8 flex flex-col gap-10">
              {/* Description */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 lg:p-8 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-headline text-headline-md text-on-surface">
                    Tentang Destinasi
                  </h2>
                  <Link
                    href="/direktori"
                    className="inline-flex items-center gap-1 font-body text-body-sm text-primary hover:text-tertiary"
                  >
                    <span
                      className="material-symbols-outlined text-body-md"
                      aria-hidden="true"
                    >
                      arrow_back
                    </span>
                    <span>Kembali ke Direktori</span>
                  </Link>
                </div>
                {dest.description.split("\n\n").map((para, idx) => (
                  <p
                    key={idx}
                    className="font-body text-body-lg text-on-surface-variant text-pretty"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {/* Photo Gallery */}
              <PhotoGallery
                media={dest.media || []}
                destinationName={dest.name}
              />

              {/* Facilities & Access Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4">
                  <h2 className="font-headline text-title-lg text-on-surface flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-tertiary"
                      aria-hidden="true"
                    >
                      deck
                    </span>
                    <span>Fasilitas</span>
                  </h2>
                  {dest.facilities && dest.facilities.length > 0 ? (
                    <ul className="flex flex-col gap-2.5 font-body text-body-md text-on-surface-variant">
                      {dest.facilities.map((fac, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className="material-symbols-outlined text-tertiary text-body-lg mt-0.5"
                            aria-hidden="true"
                          >
                            check_circle
                          </span>
                          <span>{fac}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="font-body text-body-md text-on-surface-variant">
                      Informasi fasilitas belum tersedia.
                    </p>
                  )}
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4">
                  <h2 className="font-headline text-title-lg text-on-surface flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-tertiary"
                      aria-hidden="true"
                    >
                      directions
                    </span>
                    <span>Akses &amp; Catatan Perjalanan</span>
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {dest.access_notes ||
                      "Informasi akses perjalanan belum tersedia."}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant bg-surface p-3 rounded border border-outline-variant">
                    Catatan: Kondisi jalan, jadwal penyeberangan, dan cuaca
                    setempat dapat berubah; disarankan konfirmasi sebelum
                    berangkat.
                  </p>
                </div>
              </div>

              {/* Location & Map */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 lg:p-8 flex flex-col gap-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-headline-md text-on-surface">
                      Lokasi &amp; Peta
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant mt-1">
                      {dest.address}
                    </p>
                  </div>
                  {hasValidCoords && (
                    <a
                      href={`https://maps.google.com/?q=${dest.latitude},${dest.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg transition-colors duration-state-change shrink-0"
                    >
                      <span>Buka di Google Maps</span>
                      <span
                        className="material-symbols-outlined text-body-lg"
                        aria-hidden="true"
                      >
                        open_in_new
                      </span>
                    </a>
                  )}
                </div>

                {hasValidCoords ? (
                  <InteractiveMap
                    destinations={[dest]}
                    heightClass="h-72"
                    showListToggle={false}
                    singlePinMode
                  />
                ) : (
                  <div className="rounded-md border border-outline-variant bg-surface p-6 text-center">
                    <p className="font-body text-body-md text-on-surface-variant">
                      Koordinat lokasi belum tersedia atau belum tervalidasi.
                      Gunakan alamat tertulis di atas sebagai referensi.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT SIDEBAR */}
            <aside className="lg:col-span-4 flex flex-col gap-6">
              {/* Visit Info Card (PRD Rule 4 & Section 12: never invent missing values) */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-5">
                <h2 className="font-headline text-title-lg text-on-surface border-b border-outline-variant pb-3">
                  Informasi Kunjungan
                </h2>

                <div className="flex flex-col gap-4">
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      JAM OPERASIONAL
                    </span>
                    {dest.opening_hours &&
                    Object.keys(dest.opening_hours).length > 0 ? (
                      <div className="mt-1 flex flex-col gap-1">
                        {Object.entries(dest.opening_hours).map(([k, v]) => (
                          <p
                            key={k}
                            className="font-body text-body-md text-on-surface"
                          >
                            <span className="capitalize font-medium">{k}:</span>{" "}
                            {v}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="font-body text-body-md text-on-surface mt-0.5">
                        Hubungi pengelola untuk informasi terbaru.
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      HARGA TIKET / MASUK
                    </span>
                    <p className="font-body text-body-md text-on-surface mt-0.5">
                      {formatPriceRange(
                        dest.ticket_price_min,
                        dest.ticket_price_max
                      )}
                    </p>
                  </div>

                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      KONTAK PENGELOLA
                    </span>
                    <p className="font-body text-body-md text-on-surface mt-0.5">
                      {dest.contact_info?.phone ||
                        dest.contact_info?.email ||
                        dest.contact_info?.whatsapp ||
                        "Belum tersedia"}
                    </p>
                  </div>

                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">
                      SITUS / KANAL RESMI
                    </span>
                    {dest.official_url ? (
                      <a
                        href={dest.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block font-body text-body-md text-primary hover:underline mt-0.5 break-all"
                      >
                        {dest.official_url}
                      </a>
                    ) : (
                      <p className="font-body text-body-md text-on-surface mt-0.5">
                        Belum tersedia
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Data Transparency Card (FR-09) */}
              <div className="bg-primary text-on-primary rounded-md p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-lime-accent uppercase">
                    TRANSPARANSI DATA
                  </span>
                  <span
                    className="material-symbols-outlined text-lime-accent"
                    aria-hidden="true"
                  >
                    verified_user
                  </span>
                </div>
                <h2 className="font-headline text-title-lg text-on-primary">
                  Status &amp; Sumber Informasi
                </h2>

                <div className="flex flex-col gap-3 pt-2 border-t border-on-primary/15 text-body-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-surface-container">
                      Status Verifikasi
                    </span>
                    <VerificationBadge status={dest.verification_status} />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-surface-container">
                      Sumber Informasi
                    </span>
                    <span className="font-medium text-on-primary">
                      {primarySource?.source_name || "Belum tersedia"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-surface-container">
                      Terakhir Diverifikasi
                    </span>
                    <span className="font-label text-label-sm text-on-primary">
                      {formatUpdatedDate(dest.last_verified_at)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-surface-container">
                      Terakhir Diperbarui
                    </span>
                    <span className="font-label text-label-sm text-on-primary">
                      {formatUpdatedDate(dest.updated_at)}
                    </span>
                  </div>
                </div>

                {staleData && (
                  <div className="rounded bg-warning-container text-on-warning-container p-3 text-body-sm">
                    Catatan kesegaran data: Destinasi ini belum diverifikasi
                    ulang dalam 6 bulan terakhir atau masih menunggu verifikasi.
                  </div>
                )}

                <div className="pt-3 border-t border-on-primary/15">
                  <p className="font-body text-body-sm text-surface-container">
                    Informasi yang belum terkonfirmasi tidak akan ditampilkan
                    sebagai fakta resmi.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* RELATED DESTINATIONS */}
        {related.length > 0 && (
          <section className="py-16 bg-surface-container-lowest border-t border-outline-variant">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
              <div className="flex items-center justify-between gap-4 mb-8">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Destinasi Terkait di Lampung
                </h2>
                <Link
                  href="/direktori"
                  className="font-body text-label-lg text-primary hover:text-tertiary"
                >
                  Lihat Semua →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {related.map((r) => (
                  <DestinationCard key={r.id} destination={r} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
