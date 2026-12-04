import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashPassword } from "@/lib/crypto";
import { recordAuditLog } from "@/lib/queries";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = String(body?.token || "").trim();
    const newPassword = String(body?.new_password || "");

    if (!token) {
      return NextResponse.json(
        { error: "Token pengaturan ulang wajib diisi." },
        { status: 400 }
      );
    }
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "Kata sandi baru minimal harus 8 karakter." },
        { status: 400 }
      );
    }

    const db = getDb();
    const resetRow = db
      .prepare(
        `SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token = ?`
      )
      .get(token) as
      | {
          id: string;
          user_id: string;
          expires_at: string;
          used_at: string | null;
        }
      | undefined;

    if (!resetRow || resetRow.used_at) {
      return NextResponse.json(
        { error: "Token tidak valid atau sudah digunakan." },
        { status: 400 }
      );
    }
    if (Date.now() > new Date(resetRow.expires_at).getTime()) {
      return NextResponse.json(
        { error: "Token pengaturan ulang sudah kedaluwarsa." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    db.prepare(
      `UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?`
    ).run(hashPassword(newPassword), now, resetRow.user_id);

    db.prepare(`UPDATE password_resets SET used_at = ? WHERE id = ?`).run(
      now,
      resetRow.id
    );

    recordAuditLog({
      actorId: resetRow.user_id,
      action: "PASSWORD_RESET",
      entityType: "user",
      entityId: resetRow.user_id,
    });

    return NextResponse.json({
      message: "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru.",
    });
  } catch (err) {
    console.error("POST /api/v1/auth/reset-password error:", err);
    return NextResponse.json(
      { error: "Gagal mengatur ulang kata sandi." },
      { status: 500 }
    );
  }
}
