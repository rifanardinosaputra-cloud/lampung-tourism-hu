import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { recordAuditLog } from "@/lib/queries";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["manager", "admin"]);
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const db = getDb();
    const existing = db
      .prepare(`SELECT * FROM destination_submissions WHERE id = ?`)
      .get(id) as
      | {
          id: string;
          submitted_by: string;
          status: string;
          title: string;
        }
      | undefined;

    if (!existing) {
      return NextResponse.json(
        { error: "Pengajuan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      auth.user.role === "manager" &&
      existing.submitted_by !== auth.user.id
    ) {
      return NextResponse.json(
        { error: "Anda tidak berhak mengubah pengajuan milik pengguna lain." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const nextStatus = body?.status === "pending" ? "pending" : "draft";
    const now = new Date().toISOString();

    if (body?.payload) {
      db.prepare(
        `UPDATE destination_submissions
         SET payload = ?, status = ?, submitted_at = ?
         WHERE id = ?`
      ).run(JSON.stringify(body.payload), nextStatus, now, id);
    } else {
      db.prepare(
        `UPDATE destination_submissions SET status = ?, submitted_at = ? WHERE id = ?`
      ).run(nextStatus, now, id);
    }

    recordAuditLog({
      actorId: auth.user.id,
      action: nextStatus === "pending" ? "SUBMIT_DRAFT" : "UPDATE_DRAFT",
      entityType: "destination_submission",
      entityId: id,
      entityLabel: existing.title,
      beforeData: { status: existing.status },
      afterData: { status: nextStatus },
    });

    return NextResponse.json({
      id,
      status: nextStatus,
      message:
        nextStatus === "pending"
          ? "Pengajuan berhasil dikirim ke antrean verifikasi."
          : "Draft berhasil diperbarui.",
    });
  } catch (err) {
    console.error("PATCH /api/v1/manager/submissions/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui pengajuan." },
      { status: 500 }
    );
  }
}
