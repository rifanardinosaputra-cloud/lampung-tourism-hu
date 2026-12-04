import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { isValidLampungCoordinate, slugify } from "@/lib/crypto";
import { listDestinations, recordAuditLog } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const result = listDestinations({
    q: searchParams.get("q") || undefined,
    category: searchParams.get("category") || undefined,
    region: searchParams.get("region") || undefined,
    publicationStatus: searchParams.get("status") || "all",
    sort: searchParams.get("sort") === "az" ? "az" : "newest",
    page: Number(searchParams.get("page") || "1") || 1,
    limit: Number(searchParams.get("limit") || "50") || 50,
    includeAllStatuses: true,
  });

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const categoryId = String(body?.category_id || "").trim();
    const regionId = String(body?.region_id || "").trim();
    const shortDescription = String(body?.short_description || "").trim();
    const description = String(body?.description || "").trim();
    const address = String(body?.address || "").trim();

    if (
      !name ||
      !categoryId ||
      !regionId ||
      !shortDescription ||
      !description ||
      !address
    ) {
      return NextResponse.json(
        {
          error:
            "Nama, kategori, wilayah, ringkasan, deskripsi, dan alamat wajib diisi.",
        },
        { status: 400 }
      );
    }

    const lat =
      body?.latitude !== null &&
      body?.latitude !== undefined &&
      String(body.latitude) !== ""
        ? Number(body.latitude)
        : null;
    const lng =
      body?.longitude !== null &&
      body?.longitude !== undefined &&
      String(body.longitude) !== ""
        ? Number(body.longitude)
        : null;

    if ((lat !== null || lng !== null) && !isValidLampungCoordinate(lat, lng)) {
      return NextResponse.json(
        {
          error:
            "Koordinat harus berada dalam rentang wilayah Lampung (-8.0 s.d -2.0 dan 102.0 s.d 108.0).",
        },
        { status: 400 }
      );
    }

    const db = getDb();

    // Duplicate check per PRD 11.5 (name + region)
    const dup = db
      .prepare(
        `SELECT id FROM destinations WHERE LOWER(name) = LOWER(?) AND region_id = ?`
      )
      .get(name, regionId);
    if (dup) {
      return NextResponse.json(
        {
          error:
            "Destinasi dengan nama yang sama pada wilayah ini sudah terdaftar.",
        },
        { status: 409 }
      );
    }

    const id = `dest-${crypto.randomUUID().slice(0, 8)}`;
    let slug = slugify(name);
    const slugExists = db
      .prepare(`SELECT id FROM destinations WHERE slug = ?`)
      .get(slug);
    if (slugExists) {
      slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
    }

    const now = new Date().toISOString();
    const pubStatus = body?.publication_status || "published";
    const verStatus = body?.verification_status || "verified";

    db.prepare(
      `INSERT INTO destinations (
        id, region_id, category_id, name, slug, short_description, description,
        address, latitude, longitude, ticket_price_min, ticket_price_max,
        opening_hours, facilities, contact_info, official_url, access_notes,
        verification_status, publication_status, last_verified_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      regionId,
      categoryId,
      name,
      slug,
      shortDescription,
      description,
      address,
      lat,
      lng,
      body?.ticket_price_min ? Number(body.ticket_price_min) : null,
      body?.ticket_price_max ? Number(body.ticket_price_max) : null,
      body?.opening_hours ? JSON.stringify(body.opening_hours) : null,
      JSON.stringify(Array.isArray(body?.facilities) ? body.facilities : []),
      body?.contact_info ? JSON.stringify(body.contact_info) : null,
      body?.official_url || null,
      body?.access_notes || null,
      verStatus,
      pubStatus,
      verStatus === "verified" ? now : null,
      now,
      now
    );

    if (body?.primary_image) {
      db.prepare(
        `INSERT INTO destination_media (id, destination_id, media_url, media_type, caption, is_primary, uploaded_at)
         VALUES (?, ?, ?, 'image', ?, 1, ?)`
      ).run(crypto.randomUUID(), id, String(body.primary_image), name, now);
    }

    if (body?.source_name) {
      db.prepare(
        `INSERT INTO destination_sources (id, destination_id, source_name, source_url, collected_at, verified_by, verified_at, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        crypto.randomUUID(),
        id,
        String(body.source_name),
        body?.source_url || null,
        now,
        verStatus === "verified" ? auth.user.id : null,
        verStatus === "verified" ? now : null,
        body?.source_notes || null
      );
    }

    recordAuditLog({
      actorId: auth.user.id,
      action: "CREATE_DESTINATION",
      entityType: "destination",
      entityId: id,
      entityLabel: name,
      afterData: { publication_status: pubStatus, verification_status: verStatus },
    });

    return NextResponse.json({ id, slug, name }, { status: 201 });
  } catch (err) {
    console.error("POST /api/v1/admin/destinations error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan destinasi baru." },
      { status: 500 }
    );
  }
}
