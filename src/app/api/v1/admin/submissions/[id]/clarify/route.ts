import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/queries";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const reviewNote = String(body?.review_note || "").trim();

    if (!reviewNote) {
      return NextResponse.json(
        { error: "Tuliskan catatan klarifikasi untuk pengelola." },
        { status: 400 }
      );
    }

    const db = getDb();
    const submission = db
      .prepare(`SELECT id, title, status FROM destination_submissions WHERE id = ?`)
      .get(id) as { id: string; title: string; status: string } | undefined;

    if (!submission) {
      return NextResponse.json(
        { error: "Pengajuan tidak ditemukan." },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE destination_submissions
       SET status = 'needs_clarification', reviewed_by = ?, review_note = ?, reviewed_at = ?
       WHERE id = ?`
    ).run(auth.user.id, reviewNote, now, id);

    recordAuditLog({
      actorId: auth.user.id,
      action: "REQUEST_CLARIFICATION",
      entityType: "destination_submission",
      entityId: id,
      entityLabel: submission.title,
      beforeData: { status: submission.status },
      afterData: { status: "needs_clarification", review_note: reviewNote },
    });

    return NextResponse.json({
      id,
      status: "needs_clarification",
      message: "Permintaan klarifikasi dikirim ke pengelola terkait.",
    });
  } catch (err) {
    console.error("POST /api/v1/admin/submissions/[id]/clarify error:", err);
    return NextResponse.json(
      { error: "Gagal meminta klarifikasi." },
      { status: 500 }
    );
  }
}
