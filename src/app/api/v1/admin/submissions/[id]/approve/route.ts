import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { slugify } from "@/lib/crypto";
import { recordAuditLog } from "@/lib/queries";
import type { SubmissionPayload } from "@/lib/types";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const reviewNote = String(body?.review_note || "").trim() || null;

    const db = getDb();
    const submission = db
      .prepare(`SELECT * FROM destination_submissions WHERE id = ?`)
      .get(id) as
      | {
          id: string;
          destination_id: string | null;
          submitted_by: string;
          title: string;
          payload: string;
          status: string;
        }
      | undefined;

    if (!submission) {
      return NextResponse.json(
        { error: "Pengajuan tidak ditemukan." },
        { status: 404 }
      );
    }

    const payload = JSON.parse(submission.payload) as SubmissionPayload;
    const now = new Date().toISOString();
    let targetDestId = submission.destination_id;

    if (targetDestId) {
      db.prepare(
        `UPDATE destinations SET
          name = ?,
          category_id = ?,
          region_id = ?,
          short_description = ?,
          description = ?,
          address = ?,
          latitude = ?,
          longitude = ?,
          ticket_price_min = ?,
          ticket_price_max = ?,
          opening_hours = ?,
          facilities = ?,
          contact_info = ?,
          official_url = ?,
          access_notes = ?,
          verification_status = 'verified',
          publication_status = 'published',
          last_verified_at = ?,
          updated_at = ?
         WHERE id = ?`
      ).run(
        payload.name,
        payload.category_id,
        payload.region_id,
        payload.short_description,
        payload.description,
        payload.address,
        payload.latitude,
        payload.longitude,
        payload.ticket_price_min,
        payload.ticket_price_max,
        payload.opening_hours ? JSON.stringify(payload.opening_hours) : null,
        JSON.stringify(payload.facilities || []),
        payload.contact_info ? JSON.stringify(payload.contact_info) : null,
        payload.official_url,
        payload.access_notes,
        now,
        now,
        targetDestId
      );
    } else {
      targetDestId = `dest-${crypto.randomUUID().slice(0, 8)}`;
      let slug = slugify(payload.name);
      const exists = db
        .prepare(`SELECT id FROM destinations WHERE slug = ?`)
        .get(slug);
      if (exists) slug = `${slug}-${crypto.randomBytes(2).toString("hex")}`;

      db.prepare(
        `INSERT INTO destinations (
          id, region_id, category_id, name, slug, short_description, description,
          address, latitude, longitude, ticket_price_min, ticket_price_max,
          opening_hours, facilities, contact_info, official_url, access_notes,
          verification_status, publication_status, last_verified_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified', 'published', ?, ?, ?)`
      ).run(
        targetDestId,
        payload.region_id,
        payload.category_id,
        payload.name,
        slug,
        payload.short_description,
        payload.description,
        payload.address,
        payload.latitude,
        payload.longitude,
        payload.ticket_price_min,
        payload.ticket_price_max,
        payload.opening_hours ? JSON.stringify(payload.opening_hours) : null,
        JSON.stringify(payload.facilities || []),
        payload.contact_info ? JSON.stringify(payload.contact_info) : null,
        payload.official_url,
        payload.access_notes,
        now,
        now,
        now
      );

      db.prepare(
        `INSERT OR IGNORE INTO manager_destinations (id, user_id, destination_id, assigned_at)
         VALUES (?, ?, ?, ?)`
      ).run(crypto.randomUUID(), submission.submitted_by, targetDestId, now);
    }

    if (payload.primary_image) {
      db.prepare(
        `UPDATE destination_media SET is_primary = 0 WHERE destination_id = ?`
      ).run(targetDestId);
      db.prepare(
        `INSERT INTO destination_media (id, destination_id, media_url, media_type, caption, is_primary, uploaded_at)
         VALUES (?, ?, ?, 'image', ?, 1, ?)`
      ).run(
        crypto.randomUUID(),
        targetDestId,
        payload.primary_image,
        payload.name,
        now
      );
    }

    if (Array.isArray(payload.gallery_images)) {
      for (const imgUrl of payload.gallery_images) {
        if (imgUrl) {
          db.prepare(
            `INSERT INTO destination_media (id, destination_id, media_url, media_type, caption, is_primary, uploaded_at)
             VALUES (?, ?, ?, 'image', ?, 0, ?)`
          ).run(crypto.randomUUID(), targetDestId, imgUrl, payload.name, now);
        }
      }
    }

    if (payload.source_name) {
      db.prepare(
        `INSERT INTO destination_sources (id, destination_id, source_name, source_url, collected_at, verified_by, verified_at, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        crypto.randomUUID(),
        targetDestId,
        payload.source_name,
        payload.source_url || null,
        now,
        auth.user.id,
        now,
        payload.source_notes || reviewNote
      );
    }

    db.prepare(
      `UPDATE destination_submissions
       SET status = 'approved', destination_id = ?, reviewed_by = ?, review_note = ?, reviewed_at = ?
       WHERE id = ?`
    ).run(targetDestId, auth.user.id, reviewNote, now, id);

    recordAuditLog({
      actorId: auth.user.id,
      action: "APPROVE_SUBMISSION",
      entityType: "destination_submission",
      entityId: id,
      entityLabel: submission.title,
      beforeData: { status: submission.status },
      afterData: {
        status: "approved",
        destination_id: targetDestId,
        publication_status: "published",
      },
    });

    return NextResponse.json({
      id,
      status: "approved",
      destination_id: targetDestId,
      message: `Pengajuan disetujui oleh ${auth.user.full_name} dan diterbitkan ke direktori publik.`,
    });
  } catch (err) {
    console.error("POST /api/v1/admin/submissions/[id]/approve error:", err);
    return NextResponse.json(
      { error: "Gagal menyetujui pengajuan." },
      { status: 500 }
    );
  }
}
