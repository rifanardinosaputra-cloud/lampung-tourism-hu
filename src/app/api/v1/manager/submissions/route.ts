import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { isValidLampungCoordinate } from "@/lib/crypto";
import { listSubmissions, recordAuditLog } from "@/lib/queries";
import type { SubmissionPayload } from "@/lib/types";

export async function GET() {
  const auth = await requireRole(["manager", "admin"]);
  if (auth.error) return auth.error;

  const items =
    auth.user.role === "admin"
      ? listSubmissions({})
      : listSubmissions({ submittedBy: auth.user.id });

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const auth = await requireRole(["manager", "admin"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const destinationId: string | null = body?.destination_id || null;
    const actionMode = body?.mode === "draft" ? "draft" : "pending";
    const payload = (body?.payload || {}) as Partial<SubmissionPayload>;

    const name = String(payload.name || "").trim();
    const categoryId = String(payload.category_id || "").trim();
    const regionId = String(payload.region_id || "").trim();
    const shortDescription = String(payload.short_description || "").trim();
    const description = String(payload.description || "").trim();
    const address = String(payload.address || "").trim();
    const sourceName = String(payload.source_name || "").trim();

    if (
      !name ||
      !categoryId ||
      !regionId ||
      !shortDescription ||
      !description ||
      !address ||
      !sourceName
    ) {
      return NextResponse.json(
        {
          error:
            "Field wajib belum lengkap (nama, kategori, wilayah, ringkasan, deskripsi lengkap, alamat, dan sumber informasi wajib diisi).",
        },
        { status: 400 }
      );
    }

    const lat =
      payload.latitude !== null &&
      payload.latitude !== undefined &&
      String(payload.latitude) !== ""
        ? Number(payload.latitude)
        : null;
    const lng =
      payload.longitude !== null &&
      payload.longitude !== undefined &&
      String(payload.longitude) !== ""
        ? Number(payload.longitude)
        : null;

    if ((lat !== null || lng !== null) && !isValidLampungCoordinate(lat, lng)) {
      return NextResponse.json(
        {
          error:
            "Koordinat latitude/longitude di luar rentang geografis wilayah Lampung (-8.0 s.d -2.0 dan 102.0 s.d 108.0).",
        },
        { status: 400 }
      );
    }

    const db = getDb();

    // Business Rule 8: Manager can only update destinations assigned to them
    if (destinationId && auth.user.role === "manager") {
      const assigned = db
        .prepare(
          `SELECT id FROM manager_destinations WHERE user_id = ? AND destination_id = ?`
        )
        .get(auth.user.id, destinationId);
      if (!assigned) {
        return NextResponse.json(
          {
            error:
              "Anda tidak memiliki kewenangan untuk mengubah destinasi ini.",
          },
          { status: 403 }
        );
      }
    }

    const normalizedPayload: SubmissionPayload = {
      name,
      category_id: categoryId,
      region_id: regionId,
      short_description: shortDescription,
      description,
      address,
      latitude: lat,
      longitude: lng,
      ticket_price_min:
        payload.ticket_price_min !== null &&
        payload.ticket_price_min !== undefined &&
        String(payload.ticket_price_min) !== ""
          ? Number(payload.ticket_price_min)
          : null,
      ticket_price_max:
        payload.ticket_price_max !== null &&
        payload.ticket_price_max !== undefined &&
        String(payload.ticket_price_max) !== ""
          ? Number(payload.ticket_price_max)
          : null,
      opening_hours: payload.opening_hours || null,
      facilities: Array.isArray(payload.facilities)
        ? payload.facilities.map((f) => String(f).trim()).filter(Boolean)
        : [],
      contact_info: payload.contact_info || null,
      official_url: payload.official_url
        ? String(payload.official_url).trim()
        : null,
      access_notes: payload.access_notes
        ? String(payload.access_notes).trim()
        : null,
      primary_image: payload.primary_image || null,
      gallery_images: Array.isArray(payload.gallery_images)
        ? payload.gallery_images
        : [],
      source_name: sourceName,
      source_url: payload.source_url ? String(payload.source_url).trim() : null,
      source_notes: payload.source_notes
        ? String(payload.source_notes).trim()
        : null,
    };

    const id = `sub-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const title = String(body?.title || `${name} — ${destinationId ? "Pembaruan Data" : "Destinasi Baru"}`).trim();

    db.prepare(
      `INSERT INTO destination_submissions (
        id, destination_id, submitted_by, title, payload, status, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      destinationId,
      auth.user.id,
      title,
      JSON.stringify(normalizedPayload),
      actionMode,
      now
    );

    recordAuditLog({
      actorId: auth.user.id,
      action: actionMode === "draft" ? "SAVE_SUBMISSION_DRAFT" : "SUBMIT_UPDATE",
      entityType: "destination_submission",
      entityId: id,
      entityLabel: title,
      afterData: { status: actionMode, destination_id: destinationId },
    });

    return NextResponse.json(
      {
        id,
        status: actionMode,
        message:
          actionMode === "draft"
            ? "Draft pengajuan berhasil disimpan."
            : "Pengajuan berhasil dikirim ke antrean verifikasi administrator.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/v1/manager/submissions error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pengajuan pembaruan." },
      { status: 500 }
    );
  }
}
