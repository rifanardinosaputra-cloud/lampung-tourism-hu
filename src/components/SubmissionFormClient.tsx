"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SafeImage } from "./SafeImage";
import type { Category, Destination, Region } from "@/lib/types";

interface SubmissionFormClientProps {
  assignedDestinations: Destination[];
  categories: Category[];
  regions: Region[];
  initialDestId?: string;
}

export function SubmissionFormClient({
  assignedDestinations,
  categories,
  regions,
  initialDestId,
}: SubmissionFormClientProps) {
  const router = useRouter();
  const initialDest =
    assignedDestinations.find((d) => d.id === initialDestId) ||
    assignedDestinations[0] ||
    null;

  const [destinationId, setDestinationId] = useState<string>(
    initialDest?.id || ""
  );
  const [name, setName] = useState(initialDest?.name || "");
  const [categoryId, setCategoryId] = useState(
    initialDest?.category_id || categories[0]?.id || ""
  );
  const [regionId, setRegionId] = useState(
    initialDest?.region_id || regions[0]?.id || ""
  );
  const [shortDescription, setShortDescription] = useState(
    initialDest?.short_description || ""
  );
  const [description, setDescription] = useState(
    initialDest?.description || ""
  );
  const [address, setAddress] = useState(initialDest?.address || "");
  const [latitude, setLatitude] = useState(
    initialDest?.latitude !== null && initialDest?.latitude !== undefined
      ? String(initialDest.latitude)
      : ""
  );
  const [longitude, setLongitude] = useState(
    initialDest?.longitude !== null && initialDest?.longitude !== undefined
      ? String(initialDest.longitude)
      : ""
  );
  const [facilitiesText, setFacilitiesText] = useState(
    initialDest?.facilities?.join(", ") || ""
  );
  const [openingHoursText, setOpeningHoursText] = useState(
    initialDest?.opening_hours
      ? Object.entries(initialDest.opening_hours)
          .map(([k, v]) => `${k}: ${v}`)
          .join("; ")
      : ""
  );
  const [accessNotes, setAccessNotes] = useState(
    initialDest?.access_notes || ""
  );
  const [priceMin, setPriceMin] = useState(
    initialDest?.ticket_price_min !== null &&
      initialDest?.ticket_price_min !== undefined
      ? String(initialDest.ticket_price_min)
      : ""
  );
  const [priceMax, setPriceMax] = useState(
    initialDest?.ticket_price_max !== null &&
      initialDest?.ticket_price_max !== undefined
      ? String(initialDest.ticket_price_max)
      : ""
  );
  const [contactPhone, setContactPhone] = useState(
    initialDest?.contact_info?.phone || ""
  );
  const [officialUrl, setOfficialUrl] = useState(
    initialDest?.official_url || ""
  );
  const [sourceName, setSourceName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [primaryImage, setPrimaryImage] = useState(
    initialDest?.primary_image || ""
  );
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  function handleSelectDestination(nextId: string) {
    setDestinationId(nextId);
    const found = assignedDestinations.find((d) => d.id === nextId);
    if (found) {
      setName(found.name);
      setCategoryId(found.category_id);
      setRegionId(found.region_id);
      setShortDescription(found.short_description);
      setDescription(found.description);
      setAddress(found.address);
      setLatitude(found.latitude !== null ? String(found.latitude) : "");
      setLongitude(found.longitude !== null ? String(found.longitude) : "");
      setFacilitiesText(found.facilities.join(", "));
      setAccessNotes(found.access_notes || "");
      setPriceMin(
        found.ticket_price_min !== null ? String(found.ticket_price_min) : ""
      );
      setPriceMax(
        found.ticket_price_max !== null ? String(found.ticket_price_max) : ""
      );
      setOfficialUrl(found.official_url || "");
      setPrimaryImage(found.primary_image || "");
    } else {
      setName("");
      setShortDescription("");
      setDescription("");
      setAddress("");
      setLatitude("");
      setLongitude("");
      setFacilitiesText("");
      setAccessNotes("");
      setPriceMin("");
      setPriceMax("");
      setOfficialUrl("");
      setPrimaryImage("");
    }
  }

  async function handleFileUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    isGallery = false
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/v1/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "Gagal mengunggah foto." });
        return;
      }
      if (isGallery) {
        setGalleryImages((prev) => [...prev.slice(0, 5), data.url]);
      } else {
        setPrimaryImage(data.url);
      }
      setFeedback({ ok: true, text: `Foto berhasil diunggah: ${data.filename}` });
    } catch {
      setFeedback({ ok: false, text: "Koneksi terputus saat mengunggah foto." });
    } finally {
      setUploading(false);
    }
  }

  async function submitForm(mode: "draft" | "pending") {
    setFeedback(null);
    if (
      !name.trim() ||
      !shortDescription.trim() ||
      !description.trim() ||
      !address.trim() ||
      !sourceName.trim()
    ) {
      setFeedback({
        ok: false,
        text: "Mohon lengkapi semua kolom bertanda bintang (*) termasuk Sumber Informasi.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const openingHours = openingHoursText.trim()
        ? { jadwal: openingHoursText.trim() }
        : null;

      const res = await fetch("/api/v1/manager/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination_id: destinationId || null,
          mode,
          title: `${name.trim()} — ${
            destinationId ? "Pembaruan Informasi" : "Usulan Destinasi Baru"
          }`,
          payload: {
            name: name.trim(),
            category_id: categoryId,
            region_id: regionId,
            short_description: shortDescription.trim(),
            description: description.trim(),
            address: address.trim(),
            latitude: latitude ? Number(latitude) : null,
            longitude: longitude ? Number(longitude) : null,
            ticket_price_min: priceMin ? Number(priceMin) : null,
            ticket_price_max: priceMax ? Number(priceMax) : null,
            opening_hours: openingHours,
            facilities: facilitiesText
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            contact_info: contactPhone.trim()
              ? { phone: contactPhone.trim() }
              : null,
            official_url: officialUrl.trim() || null,
            access_notes: accessNotes.trim() || null,
            primary_image: primaryImage || null,
            gallery_images: galleryImages,
            source_name: sourceName.trim(),
            source_url: sourceUrl.trim() || null,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          ok: false,
          text: data.error || "Gagal menyimpan pengajuan.",
        });
        return;
      }
      setFeedback({ ok: true, text: data.message });
      setTimeout(() => {
        router.push("/pengelola/riwayat");
        router.refresh();
      }, 900);
    } catch {
      setFeedback({
        ok: false,
        text: "Koneksi terputus saat mengirim pengajuan. Data belum tersimpan.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl flex flex-col gap-6">
      {/* Governance Rule Banner */}
      <div className="rounded-md bg-warning-container text-on-warning-container px-5 py-4 flex items-start gap-3">
        <span
          className="material-symbols-outlined shrink-0 mt-0.5"
          aria-hidden="true"
        >
          policy
        </span>
        <p className="font-body text-body-sm">
          <strong>Aturan Moderasi:</strong> Pengajuan pembaruan tidak langsung
          menimpa data publik. Perubahan baru akan tayang setelah diperiksa dan
          disetujui oleh administrator (PRD Aturan Bisnis 5).
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitForm("pending");
        }}
        className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 lg:p-8 flex flex-col gap-8"
        noValidate
      >
        {/* Target Destination Picker */}
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="font-body text-label-lg text-on-surface">
              Pilih Destinasi Target
            </span>
            <select
              value={destinationId}
              onChange={(e) => handleSelectDestination(e.target.value)}
              className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            >
              {assignedDestinations.map((d) => (
                <option key={d.id} value={d.id}>
                  Perbarui: {d.name} ({d.region_name})
                </option>
              ))}
              <option value="">+ Ajukan Usulan Destinasi Baru</option>
            </select>
          </label>
        </div>

        {/* 1. Main Information */}
        <div className="flex flex-col gap-5">
          <h2 className="font-headline text-title-lg text-on-surface border-b border-outline-variant pb-2">
            1. Informasi Utama
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Nama Destinasi <span className="text-error">*</span>
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Kategori <span className="text-error">*</span>
              </span>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Kabupaten / Kota <span className="text-error">*</span>
              </span>
              <select
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Deskripsi Singkat <span className="text-error">*</span>
              </span>
              <input
                type="text"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                required
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>

            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Deskripsi Lengkap <span className="text-error">*</span>
              </span>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
          </div>
        </div>

        {/* 2. Address & Coordinates */}
        <div className="flex flex-col gap-5">
          <h2 className="font-headline text-title-lg text-on-surface border-b border-outline-variant pb-2">
            2. Alamat &amp; Koordinat
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Alamat Lengkap <span className="text-error">*</span>
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Latitude (Rentang Lampung: -8.0 s.d -2.0)
              </span>
              <input
                type="text"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="-5.6761"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant font-label text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Longitude (Rentang Lampung: 102.0 s.d 108.0)
              </span>
              <input
                type="text"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="105.2178"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant font-label text-body-md text-on-surface"
              />
            </label>
          </div>
        </div>

        {/* 3. Photo Upload */}
        <div className="flex flex-col gap-5">
          <h2 className="font-headline text-title-lg text-on-surface border-b border-outline-variant pb-2">
            3. Foto Utama &amp; Galeri
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border-2 border-dashed border-outline-variant rounded-md p-5 bg-surface flex flex-col items-center text-center gap-2">
              {primaryImage && (
                <SafeImage
                  src={primaryImage}
                  alt="Pratinjau foto utama"
                  className="w-full h-32 object-cover rounded mb-2"
                />
              )}
              <span
                className="material-symbols-outlined text-headline-lg text-tertiary"
                aria-hidden="true"
              >
                cloud_upload
              </span>
              <p className="font-body text-body-md font-medium text-on-surface">
                Unggah Foto Utama
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Format JPG/PNG/WebP · Maksimal 5 MB
              </p>
              <label className="mt-2 px-4 py-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-sm hover:bg-surface-container cursor-pointer">
                <span>{uploading ? "Mengunggah..." : "Pilih Berkas"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileUpload(e, false)}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="border-2 border-dashed border-outline-variant rounded-md p-5 bg-surface flex flex-col items-center text-center gap-2">
              <span
                className="material-symbols-outlined text-headline-lg text-tertiary"
                aria-hidden="true"
              >
                photo_library
              </span>
              <p className="font-body text-body-md font-medium text-on-surface">
                Galeri Foto Tambahan ({galleryImages.length}/6)
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Format JPG/PNG/WebP · Maksimal 5 MB per foto
              </p>
              <label className="mt-2 px-4 py-1.5 rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-body text-body-sm hover:bg-surface-container cursor-pointer">
                <span>{uploading ? "Mengunggah..." : "Tambah Foto Galeri"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileUpload(e, true)}
                  className="sr-only"
                />
              </label>
              {galleryImages.length > 0 && (
                <div className="grid grid-cols-3 gap-2 w-full mt-2">
                  {galleryImages.map((g, idx) => (
                    <SafeImage
                      key={idx}
                      src={g}
                      alt={`Galeri ${idx + 1}`}
                      className="h-14 w-full object-cover rounded"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4. Operational & Source */}
        <div className="flex flex-col gap-5">
          <h2 className="font-headline text-title-lg text-on-surface border-b border-outline-variant pb-2">
            4. Operasional &amp; Sumber Informasi
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="md:col-span-2 flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Fasilitas Tersedia (pisahkan dengan koma)
              </span>
              <input
                type="text"
                value={facilitiesText}
                onChange={(e) => setFacilitiesText(e.target.value)}
                placeholder="Dermaga penyeberangan, kamar bilas, toilet umum"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Jam Operasional
              </span>
              <input
                type="text"
                value={openingHoursText}
                onChange={(e) => setOpeningHoursText(e.target.value)}
                placeholder="Kosongkan jika belum tersedia"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Informasi Akses &amp; Perjalanan
              </span>
              <input
                type="text"
                value={accessNotes}
                onChange={(e) => setAccessNotes(e.target.value)}
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Harga Tiket Minimum (Rp)
              </span>
              <input
                type="number"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                placeholder="Opsional"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Harga Tiket Maksimum (Rp)
              </span>
              <input
                type="number"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                placeholder="Opsional"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Kontak Pengelola
              </span>
              <input
                type="text"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="Nomor telepon atau email resmi (jika ada)"
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                URL Resmi
              </span>
              <input
                type="url"
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
                placeholder="https://..."
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Sumber Informasi <span className="text-error">*</span>
              </span>
              <input
                type="text"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                placeholder="Contoh: Pengelola Desa Wisata Pahawang"
                required
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-on-surface">
                Tautan Sumber (Opsional)
              </span>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://..."
                className="px-3.5 py-2.5 rounded bg-surface border border-outline-variant text-body-md text-on-surface"
              />
            </label>
          </div>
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

        <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={() => submitForm("draft")}
            className="px-5 py-2.5 rounded bg-surface border border-outline-variant text-on-surface hover:bg-surface-container font-body text-label-lg transition-colors duration-state-change"
          >
            Simpan Draft
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-container font-body text-label-lg transition-colors duration-state-change"
          >
            {submitting ? "Mengirim..." : "Ajukan Verifikasi"}
          </button>
        </div>
      </form>
    </div>
  );
}
