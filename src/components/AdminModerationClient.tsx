"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatUpdatedDate } from "./DestinationCard";
import type { Destination, DestinationSubmission } from "@/lib/types";

interface AdminModerationClientProps {
  initialSubmissions: DestinationSubmission[];
  destinationsById: Record<string, Destination>;
}

export function AdminModerationClient({
  initialSubmissions,
  destinationsById,
}: AdminModerationClientProps) {
  const router = useRouter();
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [feedbacks, setFeedbacks] = useState<
    Record<string, { ok: boolean; text: string }>
  >({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const visible = submissions.filter((s) =>
    statusFilter === "all" ? s.status !== "draft" : s.status === statusFilter
  );

  async function moderate(
    subId: string,
    action: "approve" | "reject" | "clarify"
  ) {
    const note = (notes[subId] || "").trim();
    if ((action === "reject" || action === "clarify") && !note) {
      setFeedbacks((prev) => ({
        ...prev,
        [subId]: {
          ok: false,
          text:
            action === "reject"
              ? "Penolakan wajib menyertakan alasan pada kolom catatan di atas."
              : "Tuliskan pertanyaan atau catatan klarifikasi untuk pengelola.",
        },
      }));
      return;
    }

    setBusyId(subId);
    try {
      const res = await fetch(`/api/v1/admin/submissions/${subId}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ review_note: note }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbacks((prev) => ({
          ...prev,
          [subId]: { ok: false, text: data.error },
        }));
        return;
      }

      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === subId
            ? {
                ...s,
                status: data.status,
                review_note: note || s.review_note,
              }
            : s
        )
      );
      setFeedbacks((prev) => ({
        ...prev,
        [subId]: { ok: true, text: data.message },
      }));
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "pending", label: "Menunggu Verifikasi" },
          { id: "needs_clarification", label: "Perlu Klarifikasi" },
          { id: "approved", label: "Disetujui" },
          { id: "rejected", label: "Ditolak" },
          { id: "all", label: "Semua (Non-Draft)" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full border font-body text-body-sm ${
              statusFilter === tab.id
                ? "bg-primary text-on-primary border-primary"
                : "bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visible.map((sub) => {
        const currentDest = sub.destination_id
          ? destinationsById[sub.destination_id]
          : null;
        const fb = feedbacks[sub.id];

        return (
          <article
            key={sub.id}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-sm font-label text-label-sm uppercase ${
                      sub.status === "approved"
                        ? "bg-success-container text-on-success-container"
                        : sub.status === "rejected"
                          ? "bg-error-container text-on-error-container"
                          : "bg-warning-container text-on-warning-container"
                    }`}
                  >
                    {sub.status === "approved"
                      ? "Disetujui"
                      : sub.status === "rejected"
                        ? "Ditolak"
                        : sub.status === "needs_clarification"
                          ? "Perlu Klarifikasi"
                          : "Menunggu Verifikasi"}
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    ID: {sub.id.toUpperCase()} · Diajukan:{" "}
                    {formatUpdatedDate(sub.submitted_at)}
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-on-surface mt-1">
                  {sub.title}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Pengelola: <strong>{sub.submitter_name}</strong> · Sumber:{" "}
                  <strong>{sub.payload?.source_name}</strong>
                </p>
              </div>
            </div>

            {/* Before vs After Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded border border-outline-variant bg-surface p-4 flex flex-col gap-2">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  SEBELUM (DATA PUBLIK SAAT INI)
                </span>
                {currentDest ? (
                  <div className="font-body text-body-sm text-on-surface-variant flex flex-col gap-1.5">
                    <p>
                      <strong>Nama:</strong> {currentDest.name}
                    </p>
                    <p>
                      <strong>Ringkasan:</strong>{" "}
                      {currentDest.short_description}
                    </p>
                    <p>
                      <strong>Akses:</strong>{" "}
                      {currentDest.access_notes || "Belum tersedia"}
                    </p>
                    <p>
                      <strong>Koordinat:</strong>{" "}
                      {currentDest.latitude ?? "—"},{" "}
                      {currentDest.longitude ?? "—"}
                    </p>
                  </div>
                ) : (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Usulan destinasi baru (belum ada di direktori publik).
                  </p>
                )}
              </div>

              <div className="rounded border-2 border-tertiary bg-success-container/30 p-4 flex flex-col gap-2">
                <span className="font-label text-label-sm text-success uppercase">
                  SESUDAH (USULAN PENGELOLA)
                </span>
                <div className="font-body text-body-sm text-on-surface flex flex-col gap-1.5">
                  <p>
                    <strong>Nama:</strong> {sub.payload?.name}
                  </p>
                  <p>
                    <strong>Ringkasan:</strong> {sub.payload?.short_description}
                  </p>
                  <p>
                    <strong>Akses:</strong>{" "}
                    {sub.payload?.access_notes || "Belum tersedia"}
                  </p>
                  <p>
                    <strong>Koordinat:</strong> {sub.payload?.latitude ?? "—"},{" "}
                    {sub.payload?.longitude ?? "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Moderation Controls */}
            {(sub.status === "pending" ||
              sub.status === "needs_clarification") && (
              <div className="pt-4 border-t border-outline-variant flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-on-surface">
                    Catatan Keputusan Moderasi (Wajib diisi jika menolak atau
                    meminta klarifikasi)
                  </span>
                  <textarea
                    rows={2}
                    value={notes[sub.id] || ""}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [sub.id]: e.target.value,
                      }))
                    }
                    placeholder="Tuliskan alasan penolakan atau catatan verifikasi..."
                    className="px-3.5 py-2 rounded bg-surface border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                {fb && (
                  <div
                    role="status"
                    className={`rounded px-4 py-3 text-body-sm ${
                      fb.ok
                        ? "bg-success-container text-on-success-container"
                        : "bg-error-container text-on-error-container"
                    }`}
                  >
                    {fb.text}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={busyId === sub.id}
                    onClick={() => moderate(sub.id, "clarify")}
                    className="px-4 py-2 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-container font-body text-body-sm font-medium"
                  >
                    Minta Klarifikasi
                  </button>
                  <button
                    type="button"
                    disabled={busyId === sub.id}
                    onClick={() => moderate(sub.id, "reject")}
                    className="px-4 py-2 rounded bg-error text-on-error hover:opacity-90 font-body text-body-sm font-medium"
                  >
                    Tolak Pengajuan
                  </button>
                  <button
                    type="button"
                    disabled={busyId === sub.id}
                    onClick={() => moderate(sub.id, "approve")}
                    className="px-5 py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-body-sm font-medium"
                  >
                    {busyId === sub.id
                      ? "Memproses..."
                      : "Setujui & Terbitkan"}
                  </button>
                </div>
              </div>
            )}

            {sub.review_note &&
              sub.status !== "pending" &&
              sub.status !== "needs_clarification" && (
                <div className="rounded bg-surface p-3 border border-outline-variant text-body-sm text-on-surface-variant">
                  <strong>Catatan Pemeriksa ({sub.reviewer_name}):</strong>{" "}
                  {sub.review_note}
                </div>
              )}
          </article>
        );
      })}

      {visible.length === 0 && (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-10 text-center text-body-md text-on-surface-variant">
          Tidak ada pengajuan dengan status ini.
        </div>
      )}
    </div>
  );
}
