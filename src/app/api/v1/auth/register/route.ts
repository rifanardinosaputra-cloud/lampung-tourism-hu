import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashPassword, signSessionToken } from "@/lib/crypto";
import { checkRateLimit, SESSION_COOKIE_NAME } from "@/lib/auth";
import { recordAuditLog } from "@/lib/queries";

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for") || "local";
    if (!checkRateLimit(`register:${ip}`, 10, 60_000)) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan pendaftaran. Coba lagi sebentar." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const fullName = String(body?.full_name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Nama lengkap minimal 2 karakter." },
        { status: 400 }
      );
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Alamat email tidak valid." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Kata sandi minimal 8 karakter." },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare(`SELECT id FROM users WHERE LOWER(email) = ?`)
      .get(email);
    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar pada sistem." },
        { status: 409 }
      );
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    // Strictly register as 'visitor'; manager/admin accounts are provisioned by administrator
    db.prepare(
      `INSERT INTO users (id, full_name, email, password_hash, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'visitor', 'active', ?, ?)`
    ).run(id, fullName, email, hashPassword(password), now, now);

    recordAuditLog({
      actorId: id,
      action: "USER_REGISTER",
      entityType: "user",
      entityId: id,
      entityLabel: fullName,
      afterData: { role: "visitor" },
    });

    const token = signSessionToken({
      userId: id,
      role: "visitor",
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });

    const response = NextResponse.json(
      {
        user: {
          id,
          full_name: fullName,
          email,
          role: "visitor",
          status: "active",
        },
      },
      { status: 201 }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 24 * 60 * 60,
    });
    return response;
  } catch (err) {
    console.error("POST /api/v1/auth/register error:", err);
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun baru." },
      { status: 500 }
    );
  }
}
