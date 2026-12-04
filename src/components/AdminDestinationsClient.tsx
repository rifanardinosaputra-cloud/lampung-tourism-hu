"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SafeImage } from "./SafeImage";
import { VerificationBadge } from "./VerificationBadge";
import { formatUpdatedDate } from "./DestinationCard";
import type { Category, Destination, Region } from "@/lib/types";

interface AdminDestinationsClientProps {
  initialDestinations: Destination[];
  categories: Category[];
  regions: Region[];
}

export function AdminDestinationsClient({
  initialDestinations,
  categories: initialCategories,
  regions: initialRegions,
}: AdminDestinationsClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"destinasi" | "kategori" | "wilayah">(
    "destinasi"
  );
  const [destinations, setDestinations] = useState(initialDestinations);
  const [categories, setCategories] = useState(initialCategories);
  const [regions, setRegions] = useState(initialRegions);

  const [q, setQ] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Create/Edit Destination Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Destination | null>(null);
  const [formName, setFormName] = useState("");
  const [formCat, setFormCat] = useState(categories[0]?.id || "");
  const [formReg, setFormReg] = useState(regions[0]?.id || "");
  const [formShort, setFormShort] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formAddr, setFormAddr] = useState("");
  const [formLat, setFormLat] = useState("");
  const [formLng, setFormLng] = useState("");
  const [formSource, setFormSource] = useState("");

  // Taxonomy creation
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newRegName, setNewRegName] = useState("");
  const [newRegType, setNewRegType] = useState("Kabupaten");

  const filtered = destinations.filter((d) => {
    const matchQ =
      !q.trim() ||
      d.name.toLowerCase().includes(q.toLowerCase()) ||
      (d.region_name || "").toLowerCase().includes(q.toLowerCase());
    const matchCat = catFilter === "all" || d.category_id === catFilter;
    const matchStatus =
      statusFilter === "all" || d.publication_status === statusFilter;
    return matchQ && matchCat && matchStatus;
  });

  function openCreate() {
    setEditing(null);
    setFormName("");
    setFormCat(categories[0]?.id || "");
    setFormReg(regions[0]?.id || "");
    setFormShort("");
    setFormDesc("");
    setFormAddr("");
    setFormLat("");
    setFormLng("");
    setFormSource("Verifikasi Administrator Lampung Tourism Hub");
    setModalOpen(true);
  }

  function openEdit(d: Destination) {
    setEditing(d);
    setFormName(d.name);
    setFormCat(d.category_id);
    setFormReg(d.region_id);
    setFormShort(d.short_description);
    setFormDesc(d.description);
    setFormAddr(d.address);
    setFormLat(d.latitude !== null ? String(d.latitude) : "");
    setFormLng(d.longitude !== null ? String(d.longitude) : "");
    setFormSource("");
    setModalOpen(true);
  }

  async function saveDestination(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (editing) {
      const res = await fetch(`/api/v1/admin/destinations/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expected_updated_at: editing.updated_at,
          name: formName,
          category_id: formCat,
          region_id: formReg,
          short_description: formShort,
          description: formDesc,
          address: formAddr,
          latitude: formLat || null,
          longitude: formLng || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error });
        return;
      }
      setFeedback({ ok: true, text: "Perubahan destinasi disimpan." });
      setModalOpen(false);
      router.refresh();
      const refreshRes = await fetch("/api/v1/admin/destinations");
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json();
        setDestinations(refreshed.items);
      }
    } else {
      const res = await fetch("/api/v1/admin/destinations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formName,
          category_id: formCat,
          region_id: formReg,
          short_description: formShort,
          description: formDesc,
          address: formAddr,
          latitude: formLat || null,
          longitude: formLng || null,
          source_name: formSource,
          publication_status: "published",
          verification_status: "verified",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error });
        return;
      }
      setFeedback({ ok: true, text: `Destinasi ${data.name} ditambahkan.` });
      setModalOpen(false);
      router.refresh();
      const refreshRes = await fetch("/api/v1/admin/destinations");
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json();
        setDestinations(refreshed.items);
      }
    }
  }

  async function toggleStatus(dest: Destination) {
    const nextStatus =
      dest.publication_status === "published" ? "archived" : "published";
    const res = await fetch(`/api/v1/admin/destinations/${dest.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        expected_updated_at: dest.updated_at,
        publication_status: nextStatus,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ ok: false, text: data.error });
      return;
    }
    setDestinations((prev) =>
      prev.map((d) =>
        d.id === dest.id
          ? {
              ...d,
              publication_status: nextStatus,
              updated_at: data.updated_at,
            }
          : d
      )
    );
    setFeedback({
      ok: true,
      text: `${dest.name} sekarang berstatus ${
        nextStatus === "published" ? "Diterbitkan" : "Diarsipkan"
      }.`,
    });
    router.refresh();
  }

  async function createTaxonomy(kind: "category" | "region") {
    setFeedback(null);
    const body =
      kind === "category"
        ? { kind, name: newCatName, description: newCatDesc }
        : { kind, name: newRegName, region_type: newRegType };
    const res = await fetch("/api/v1/admin/taxonomy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ ok: false, text: data.error });
      return;
    }
    if (kind === "category") {
      setCategories((prev) => [
        ...prev,
        {
          id: data.id,
          name: data.name,
          slug: data.name.toLowerCase().replace(/\s+/g, "-"),
          description: newCatDesc,
          icon: "place",
          is_active: true,
        },
      ]);
      setNewCatName("");
      setNewCatDesc("");
    } else {
      setRegions((prev) => [
        ...prev,
        {
          id: data.id,
          name: data.name,
          region_type: data.region_type,
          province: "Lampung",
          created_at: new Date().toISOString(),
        },
      ]);
      setNewRegName("");
    }
    setFeedback({ ok: true, text: `Data ${data.name} berhasil ditambahkan.` });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded bg-surface-container-lowest border border-outline-variant p-1">
          {(
            [
              { id: "destinasi", label: "Data Destinasi" },
              { id: "kategori", label: "Kategori Wisata" },
              { id: "wilayah", label: "Wilayah Administratif" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-sm font-body text-body-sm font-medium ${
                tab === t.id
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "destinasi" && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-body-sm font-medium"
          >
            <span className="material-symbols-outlined text-body-md">add</span>
            <span>Tambah Destinasi</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded px-4 py-3 text-body-sm ${
            feedback.ok
              ? "bg-success-container text-on-success-container"
              : "bg-error-container text-on-error-container"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {tab === "destinasi" && (
        <>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6">
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Cari nama destinasi atau wilayah..."
                className="w-full px-3.5 py-2 rounded bg-surface border border-outline-variant text-body-sm text-on-surface"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                aria-label="Filter kategori"
                className="w-full px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm text-on-surface"
              >
                <option value="all">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter status publikasi"
                className="w-full px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm text-on-surface"
              >
                <option value="all">Semua Status</option>
                <option value="published">Diterbitkan</option>
                <option value="archived">Diarsipkan</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-outline-variant bg-surface text-on-surface-variant font-label text-label-sm uppercase">
                  <th className="py-3.5 px-4">Destinasi</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4">Wilayah</th>
                  <th className="py-3.5 px-4">Verifikasi</th>
                  <th className="py-3.5 px-4">Publikasi</th>
                  <th className="py-3.5 px-4">Pembaruan</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-body-sm">
                {filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-surface/60">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      <SafeImage
                        src={d.primary_image}
                        alt={d.name}
                        className="w-12 h-9 rounded object-cover shrink-0"
                      />
                      <span className="font-medium text-on-surface">
                        {d.name}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">{d.category_name}</td>
                    <td className="py-3.5 px-4">{d.region_name}</td>
                    <td className="py-3.5 px-4">
                      <VerificationBadge status={d.verification_status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-sm font-label text-label-sm uppercase ${
                          d.publication_status === "published"
                            ? "bg-success-container text-on-success-container"
                            : "bg-surface-container text-on-surface-variant"
                        }`}
                      >
                        {d.publication_status === "published"
                          ? "Diterbitkan"
                          : "Diarsipkan"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-on-surface-variant">
                      {formatUpdatedDate(d.updated_at)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {d.publication_status === "published" && (
                        <Link
                          href={`/destinasi/${d.slug}`}
                          className="text-primary hover:underline mr-3"
                        >
                          Lihat
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(d)}
                        className="text-on-surface-variant hover:text-primary mr-3"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(d)}
                        className={
                          d.publication_status === "published"
                            ? "text-on-surface-variant hover:text-error"
                            : "text-tertiary hover:underline"
                        }
                      >
                        {d.publication_status === "published"
                          ? "Arsipkan"
                          : "Terbitkan"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "kategori" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md divide-y divide-outline-variant">
            {categories.map((c) => (
              <div
                key={c.id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-headline text-title-md text-on-surface">
                    {c.name}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {c.description || "—"}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-sm bg-success-container text-on-success-container font-label text-label-sm uppercase">
                  Aktif
                </span>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4 h-max">
            <h2 className="font-headline text-title-lg text-on-surface">
              Tambah Kategori Baru
            </h2>
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="Nama kategori (mis. Agrowisata)"
              className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-sm"
            />
            <input
              type="text"
              value={newCatDesc}
              onChange={(e) => setNewCatDesc(e.target.value)}
              placeholder="Deskripsi singkat kategori"
              className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-sm"
            />
            <button
              type="button"
              onClick={() => createTaxonomy("category")}
              className="px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg"
            >
              Simpan Kategori
            </button>
          </div>
        </div>
      )}

      {tab === "wilayah" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-md divide-y divide-outline-variant">
            {regions.map((r) => (
              <div
                key={r.id}
                className="p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-headline text-title-md text-on-surface">
                    {r.name}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {r.region_type} · Provinsi {r.province}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4 h-max">
            <h2 className="font-headline text-title-lg text-on-surface">
              Tambah Kabupaten / Kota
            </h2>
            <input
              type="text"
              value={newRegName}
              onChange={(e) => setNewRegName(e.target.value)}
              placeholder="Contoh: Kab. Pringsewu"
              className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-sm"
            />
            <select
              value={newRegType}
              onChange={(e) => setNewRegType(e.target.value)}
              className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-sm"
            >
              <option value="Kabupaten">Kabupaten</option>
              <option value="Kota">Kota</option>
            </select>
            <button
              type="button"
              onClick={() => createTaxonomy("region")}
              className="px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg"
            >
              Simpan Wilayah
            </button>
          </div>
        </div>
      )}

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-primary/60 flex items-center justify-center p-4">
          <form
            onSubmit={saveDestination}
            className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h2 className="font-headline text-headline-md text-on-surface">
                {editing ? `Edit: ${editing.name}` : "Tambah Destinasi Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="md:col-span-2 flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Nama Destinasi *
                </span>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Kategori *
                </span>
                <select
                  value={formCat}
                  onChange={(e) => setFormCat(e.target.value)}
                  className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Wilayah *
                </span>
                <select
                  value={formReg}
                  onChange={(e) => setFormReg(e.target.value)}
                  className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
                >
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="md:col-span-2 flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Deskripsi Singkat *
                </span>
                <input
                  type="text"
                  required
                  value={formShort}
                  onChange={(e) => setFormShort(e.target.value)}
                  className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
                />
              </label>

              <label className="md:col-span-2 flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Deskripsi Lengkap *
                </span>
                <textarea
                  rows={3}
                  required
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
                />
              </label>

              <label className="md:col-span-2 flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Alamat *
                </span>
                <input
                  type="text"
                  required
                  value={formAddr}
                  onChange={(e) => setFormAddr(e.target.value)}
                  className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Latitude
                </span>
                <input
                  type="text"
                  value={formLat}
                  onChange={(e) => setFormLat(e.target.value)}
                  placeholder="-5.4292"
                  className="px-3 py-2 rounded bg-surface border border-outline-variant font-label text-body-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-body-sm font-medium">
                  Longitude
                </span>
                <input
                  type="text"
                  value={formLng}
                  onChange={(e) => setFormLng(e.target.value)}
                  placeholder="105.2610"
                  className="px-3 py-2 rounded bg-surface border border-outline-variant font-label text-body-sm"
                />
              </label>

              {!editing && (
                <label className="md:col-span-2 flex flex-col gap-1">
                  <span className="font-body text-body-sm font-medium">
                    Sumber Informasi
                  </span>
                  <input
                    type="text"
                    value={formSource}
                    onChange={(e) => setFormSource(e.target.value)}
                    className="px-3 py-2 rounded bg-surface border border-outline-variant text-body-sm"
                  />
                </label>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-outline-variant">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded border border-outline-variant text-body-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-body-sm font-medium"
              >
                Simpan Data
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
