import Link from "next/link";
import { SafeImage } from "./SafeImage";
import { VerificationBadge } from "./VerificationBadge";
import type { Destination } from "@/lib/types";

export function formatUpdatedDate(iso: string | null | undefined): string {
  if (!iso) return "Belum tersedia";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "Belum tersedia";
  }
}

export function DestinationCard({
  destination,
  view = "grid",
}: {
  destination: Destination;
  view?: "grid" | "list";
}) {
  const updatedLabel = destination.last_verified_at
    ? `Diverifikasi: ${formatUpdatedDate(destination.last_verified_at)}`
    : `Diperbarui: ${formatUpdatedDate(destination.updated_at)}`;

  if (view === "list") {
    return (
      <article className="group bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden flex flex-col sm:flex-row hover:border-tertiary transition-colors duration-state-change">
        <div className="relative sm:w-64 aspect-[16/10] sm:aspect-auto bg-surface-container overflow-hidden shrink-0">
          <SafeImage
            src={destination.primary_image}
            alt={`${destination.name} di ${destination.region_name}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-image-zoom"
          />
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
            {destination.category_name}
          </span>
        </div>
        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md text-on-surface-variant uppercase">
                {destination.region_name}
              </span>
              <VerificationBadge status={destination.verification_status} />
            </div>
            <h3 className="font-headline text-title-lg text-on-surface">
              {destination.name}
            </h3>
            <p className="font-body text-body-md text-on-surface-variant line-clamp-2">
              {destination.short_description}
            </p>
          </div>
          <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-4">
            <span className="font-body text-body-sm text-on-surface-variant">
              {updatedLabel}
            </span>
            <Link
              href={`/destinasi/${destination.slug}`}
              className="inline-flex items-center gap-1 font-body text-label-lg text-primary hover:text-tertiary"
            >
              <span>Lihat Detail</span>
              <span
                className="material-symbols-outlined text-body-lg"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-surface border border-outline-variant rounded-md overflow-hidden flex flex-col justify-between hover:border-tertiary transition-colors duration-state-change">
      <div>
        <div className="relative aspect-[16/10] bg-surface-container overflow-hidden">
          <SafeImage
            src={destination.primary_image}
            alt={`${destination.name} di ${destination.region_name}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-image-zoom"
          />
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-lime-accent text-on-lime-accent font-label text-label-md uppercase">
            {destination.category_name}
          </span>
        </div>
        <div className="p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant uppercase truncate">
              {destination.region_name}
            </span>
            <VerificationBadge status={destination.verification_status} />
          </div>
          <h3 className="font-headline text-title-lg text-on-surface">
            {destination.name}
          </h3>
          <p className="font-body text-body-md text-on-surface-variant line-clamp-3">
            {destination.short_description}
          </p>
        </div>
      </div>
      <footer className="px-5 py-3.5 border-t border-outline-variant flex items-center justify-between bg-surface-container-lowest">
        <span className="font-body text-body-sm text-on-surface-variant truncate pr-2">
          {updatedLabel}
        </span>
        <Link
          href={`/destinasi/${destination.slug}`}
          className="inline-flex items-center gap-1 font-body text-label-lg text-primary hover:text-tertiary shrink-0"
        >
          <span>Lihat Detail</span>
          <span
            className="material-symbols-outlined text-body-lg"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </Link>
      </footer>
    </article>
  );
}
