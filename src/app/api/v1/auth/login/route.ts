import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { signSessionToken, verifyPassword } from "@/lib/crypto";
import { checkRateLimit, SESSION_COOKIE_NAME } from "@/lib/auth";
import { recordAuditLog } from "@/lib/queries";
import type { UserRole, UserStatus } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "local";
    if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan masuk. Coba lagi dalam 1 menit." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    const remember = Boolean(body?.remember);

    if (!email || !email.includes("@") || !password) {
      return NextResponse.json(
        { error: "Email dan kata sandi wajib diisi dengan format yang benar." },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db
      .prepare(
        `SELECT id, full_name, email, password_hash, role, status FROM users WHERE LOWER(email) = ?`
      )
      .get(email) as
      | {
          id: string;
          full_name: string;
          email: string;
          password_hash: string;
          role: UserRole;
          status: UserStatus;
        }
      | undefined;

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json(
        { error: "Email atau kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    if (user.status !== "active") {
      return NextResponse.json(
        { error: "Akun Anda sedang dinonaktifkan. Hubungi administrator." },
        { status: 403 }
      );
    }

    const ttlMs = remember ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
    const token = signSessionToken({
      userId: user.id,
      role: user.role,
      exp: Date.now() + ttlMs,
    });

    recordAuditLog({
      actorId: user.id,
      action: "USER_LOGIN",
      entityType: "user",
      entityId: user.id,
      entityLabel: `${user.full_name} (${user.role})`,
      afterData: { role: user.role },
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor(ttlMs / 1000),
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (err) {
    console.error("POST /api/v1/auth/login error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses autentikasi." },
      { status: 500 }
    );
  }
}
