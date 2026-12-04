import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { isValidLampungCoordinate } from "@/lib/crypto";
import { recordAuditLog } from "@/lib/queries";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const db = getDb();

    const current = db
      .prepare(`SELECT * FROM destinations WHERE id = ?`)
      .get(id) as Record<string, unknown> | undefined;

    if (!current) {
      return NextResponse.json(
        { error: "Destinasi tidak ditemukan." },
        { status: 404 }
      );
    }

    // Optimistic concurrency guard per PRD Section 12 ("Dua admin mengubah data bersamaan")
    if (
      body?.expected_updated_at &&
      body.expected_updated_at !== current.updated_at
    ) {
      return NextResponse.json(
        {
          error:
            "Data destinasi telah diperbarui oleh administrator lain. Muat ulang halaman sebelum menyimpan perubahan.",
        },
        { status: 409 }
      );
    }

    const lat =
      body?.latitude !== undefined
        ? body.latitude === null || body.latitude === ""
          ? null
          : Number(body.latitude)
        : (current.latitude as number | null);
    const lng =
      body?.longitude !== undefined
        ? body.longitude === null || body.longitude === ""
          ? null
          : Number(body.longitude)
        : (current.longitude as number | null);

    if ((lat !== null || lng !== null) && !isValidLampungCoordinate(lat, lng)) {
      return NextResponse.json(
        { error: "Koordinat di luar rentang geografis Lampung." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const nextPubStatus =
      body?.publication_status || (current.publication_status as string);
    const nextVerStatus =
      body?.verification_status || (current.verification_status as string);
    const nextVerifiedAt =
      nextVerStatus === "verified"
        ? (current.last_verified_at as string | null) || now
        : (current.last_verified_at as string | null);

    db.prepare(
      `UPDATE destinations SET
        name = COALESCE(?, name),
        category_id = COALESCE(?, category_id),
        region_id = COALESCE(?, region_id),
        short_description = COALESCE(?, short_description),
        description = COALESCE(?, description),
        address = COALESCE(?, address),
        latitude = ?,
        longitude = ?,
        access_notes = COALESCE(?, access_notes),
        publication_status = ?,
        verification_status = ?,
        last_verified_at = ?,
        updated_at = ?
       WHERE id = ?`
    ).run(
      body?.name ?? null,
      body?.category_id ?? null,
      body?.region_id ?? null,
      body?.short_description ?? null,
      body?.description ?? null,
      body?.address ?? null,
      lat,
      lng,
      body?.access_notes ?? null,
      nextPubStatus,
      nextVerStatus,
      nextVerifiedAt,
      now,
      id
    );

    recordAuditLog({
      actorId: auth.user.id,
      action:
        nextPubStatus === "archived"
          ? "ARCHIVE_DESTINATION"
          : nextPubStatus === "published" &&
              current.publication_status !== "published"
            ? "PUBLISH_DESTINATION"
            : "UPDATE_DESTINATION",
      entityType: "destination",
      entityId: id,
      entityLabel: String(body?.name || current.name),
      beforeData: {
        publication_status: current.publication_status,
        verification_status: current.verification_status,
      },
      afterData: {
        publication_status: nextPubStatus,
        verification_status: nextVerStatus,
      },
    });

    return NextResponse.json({
      id,
      publication_status: nextPubStatus,
      verification_status: nextVerStatus,
      updated_at: now,
    });
  } catch (err) {
    console.error("PATCH /api/v1/admin/destinations/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data destinasi." },
      { status: 500 }
    );
  }
}
