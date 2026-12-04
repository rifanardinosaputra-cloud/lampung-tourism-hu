import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "./db";
import { verifySessionToken } from "./crypto";
import type { User, UserRole } from "./types";

export const SESSION_COOKIE_NAME = "lth_session";

// Simple sliding-window rate limiter for sensitive endpoints (PRD 11.2)
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests = 20,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(key) || []).filter(
    (t) => now - t < windowMs
  );
  if (timestamps.length >= maxRequests) {
    rateBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(key, timestamps);
  return true;
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const payload = verifySessionToken(token);
    if (!payload) return null;

    const db = getDb();
    const row = db
      .prepare(
        `SELECT id, full_name, email, role, status, created_at, updated_at
         FROM users WHERE id = ?`
      )
      .get(payload.userId) as User | undefined;

    if (!row || row.status !== "active") return null;
    return { ...row };
  } catch {
    return null;
  }
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<{ user: User; error?: never } | { user?: never; error: NextResponse }> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Autentikasi diperlukan. Silakan masuk terlebih dahulu." },
        { status: 401 }
      ),
    };
  }

  if (!allowedRoles.includes(user.role)) {
    // Log unauthorized access attempt per PRD Section 12
    try {
      const db = getDb();
      db.prepare(
        `INSERT INTO audit_logs (id, actor_id, action, entity_type, entity_id, entity_label, before_data, after_data, created_at)
         VALUES (?, ?, 'UNAUTHORIZED_ACCESS', 'auth', ?, ?, NULL, ?, ?)`
      ).run(
        crypto.randomUUID(),
        user.id,
        user.id,
        user.email,
        JSON.stringify({ required_roles: allowedRoles, actual_role: user.role }),
        new Date().toISOString()
      );
    } catch {
      // ignore audit failure on error path
    }

    return {
      error: NextResponse.json(
        { error: "Akses ditolak. Peran Anda tidak memiliki izin untuk tindakan ini." },
        { status: 403 }
      ),
    };
  }

  return { user };
}
