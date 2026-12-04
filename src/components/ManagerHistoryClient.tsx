"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatUpdatedDate } from "./DestinationCard";
import type { DestinationSubmission } from "@/lib/types";

export function ManagerHistoryClient({
  initialSubmissions,
}: {
  initialSubmissions: DestinationSubmission[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialSubmissions);
  const [filter, setFilter] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const filtered = items.filter((s) =>
    filter === "all" ? true : s.status === filter
  );

  async function submitDraft(id: string) {
    setBusyId(id);
    setMessage(null);
    try {
      const res = await fetch(`/api/v1/manager/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "pending" }),
      });
      const data = await res.json();
      if (res.ok) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: "pending" } : item
          )
        );
        setMessage(data.message);
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "Semua" },
            { id: "draft", label: "Draft" },
            { id: "pending", label: "Menunggu Verifikasi" },
            { id: "needs_clarification", label: "Perlu Klarifikasi" },
            { id: "approved", label: "Disetujui" },
            { id: "rejected", label: "Ditolak" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full border font-body text-body-sm ${
                filter === tab.id
                  ? "bg-primary text-on-primary border-primary"
                  : "bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div className="rounded px-4 py-3 text-body-sm bg-success-container text-on-success-container">
          {message}
        </div>
      )}

      <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[760px]">
          <thead>
            <tr className="border-b border-outline-variant bg-surface text-on-surface-variant font-label text-label-sm uppercase">
              <th className="py-3.5 px-4">ID</th>
              <th className="py-3.5 px-4">Judul Pengajuan</th>
              <th className="py-3.5 px-4">Sumber</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Catatan Pemeriksa</th>
              <th className="py-3.5 px-4">Tanggal</th>
              <th className="py-3.5 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant text-body-sm">
            {filtered.map((sub) => (
              <tr key={sub.id} className="hover:bg-surface/60">
                <td className="py-3.5 px-4 font-label text-label-sm uppercase text-on-surface-variant">
                  {sub.id}
                </td>
                <td className="py-3.5 px-4 font-medium text-on-surface">
                  {sub.title}
                </td>
                <td className="py-3.5 px-4 text-on-surface-variant">
                  {sub.payload?.source_name || "Belum tersedia"}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-sm font-label text-label-sm uppercase ${
                      sub.status === "approved"
                        ? "bg-success-container text-on-success-container"
                        : sub.status === "rejected"
                          ? "bg-error-container text-on-error-container"
                          : sub.status === "draft"
                            ? "bg-surface-container text-on-surface-variant"
                            : "bg-warning-container text-on-warning-container"
                    }`}
                  >
                    {sub.status === "approved"
                      ? "Disetujui"
                      : sub.status === "rejected"
                        ? "Ditolak"
                        : sub.status === "draft"
                          ? "Draft"
                          : sub.status === "needs_clarification"
                            ? "Perlu Klarifikasi"
                            : "Menunggu"}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-on-surface-variant max-w-xs">
                  {sub.review_note || "—"}
                </td>
                <td className="py-3.5 px-4 text-on-surface-variant">
                  {formatUpdatedDate(sub.submitted_at)}
                </td>
                <td className="py-3.5 px-4 text-right">
                  {sub.status === "draft" && (
                    <button
                      type="button"
                      disabled={busyId === sub.id}
                      onClick={() => submitDraft(sub.id)}
                      className="text-primary hover:underline font-medium"
                    >
                      {busyId === sub.id ? "Mengirim..." : "Kirim Verifikasi"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="py-8 text-center text-on-surface-variant"
                >
                  Tidak ada pengajuan untuk filter ini.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
