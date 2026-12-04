import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkRateLimit } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "local";
    if (!checkRateLimit(`forgot:${ip}`, 10, 60_000)) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan. Silakan tunggu sebentar." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Format alamat email tidak valid." },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db
      .prepare(`SELECT id FROM users WHERE LOWER(email) = ?`)
      .get(email) as { id: string } | undefined;

    let previewToken: string | undefined;
    if (user) {
      const token = crypto.randomBytes(24).toString("hex");
      const now = new Date();
      const expires = new Date(now.getTime() + 30 * 60 * 1000);
      db.prepare(
        `INSERT INTO password_resets (id, user_id, token, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`
      ).run(
        crypto.randomUUID(),
        user.id,
        token,
        expires.toISOString(),
        now.toISOString()
      );
      if (process.env.NODE_ENV !== "production") {
        previewToken = token;
      }
    }

    return NextResponse.json({
      message:
        "Jika email terdaftar pada sistem, instruksi pengaturan ulang kata sandi telah dibuat.",
      ...(previewToken ? { demo_reset_token: previewToken } : {}),
    });
  } catch (err) {
    console.error("POST /api/v1/auth/forgot-password error:", err);
    return NextResponse.json(
      { error: "Gagal memproses permintaan pemulihan kata sandi." },
      { status: 500 }
    );
  }
}
