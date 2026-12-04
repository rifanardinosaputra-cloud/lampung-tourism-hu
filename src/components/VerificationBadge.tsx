import type { VerificationStatus } from "@/lib/types";

export function VerificationBadge({
  status,
}: {
  status: VerificationStatus;
}) {
  if (status === "verified") {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-success-container text-on-success-container font-label text-label-sm uppercase shrink-0"
      >
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          verified
        </span>
        <span>Terverifikasi</span>
      </span>
    );
  }

  if (status === "needs_review") {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm uppercase shrink-0"
      >
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          schedule
        </span>
        <span>Perlu Ditinjau</span>
      </span>
    );
  }

  return (
    <span
      role="status"
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-surface-container text-on-surface-variant font-label text-label-sm uppercase shrink-0"
    >
      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
        info
      </span>
      <span>Belum Diverifikasi</span>
    </span>
  );
}
