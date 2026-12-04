import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { hashPassword } from "@/lib/crypto";
import { recordAuditLog } from "@/lib/queries";
import type { UserRole, UserStatus } from "@/lib/types";

export async function GET() {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const db = getDb();
  const users = db
    .prepare(
      `SELECT id, full_name, email, role, status, created_at, updated_at
       FROM users ORDER BY created_at DESC`
    )
    .all() as Array<{
    id: string;
    full_name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    created_at: string;
    updated_at: string;
  }>;

  const assignments = db
    .prepare(
      `SELECT md.user_id, d.id as destination_id, d.name as destination_name
       FROM manager_destinations md
       JOIN destinations d ON md.destination_id = d.id`
    )
    .all() as Array<{
    user_id: string;
    destination_id: string;
    destination_name: string;
  }>;

  const items = users.map((u) => ({
    ...u,
    assigned_destinations: assignments.filter((a) => a.user_id === u.id),
  }));

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const fullName = String(body?.full_name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    const role = (body?.role || "manager") as UserRole;

    if (!fullName || !email || !email.includes("@") || password.length < 8) {
      return NextResponse.json(
        {
          error:
            "Nama lengkap, email valid, dan kata sandi (minimal 8 karakter) wajib diisi.",
        },
        { status: 400 }
      );
    }
    if (!["visitor", "manager", "admin"].includes(role)) {
      return NextResponse.json({ error: "Peran tidak valid." }, { status: 400 });
    }

    const db = getDb();
    const exists = db
      .prepare(`SELECT id FROM users WHERE LOWER(email) = ?`)
      .get(email);
    if (exists) {
      return NextResponse.json(
        { error: "Email sudah terdaftar." },
        { status: 409 }
      );
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO users (id, full_name, email, password_hash, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'active', ?, ?)`
    ).run(id, fullName, email, hashPassword(password), role, now, now);

    if (Array.isArray(body?.destination_ids)) {
      const assignStmt = db.prepare(
        `INSERT OR IGNORE INTO manager_destinations (id, user_id, destination_id, assigned_at) VALUES (?, ?, ?, ?)`
      );
      for (const destId of body.destination_ids) {
        assignStmt.run(crypto.randomUUID(), id, String(destId), now);
      }
    }

    recordAuditLog({
      actorId: auth.user.id,
      action: "CREATE_USER",
      entityType: "user",
      entityId: id,
      entityLabel: `${fullName} (${role})`,
      afterData: { email, role },
    });

    return NextResponse.json(
      { id, full_name: fullName, email, role, status: "active" },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/v1/admin/users error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan pengguna baru." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const userId = String(body?.user_id || "");
    if (!userId) {
      return NextResponse.json(
        { error: "ID pengguna wajib disertakan." },
        { status: 400 }
      );
    }

    const db = getDb();
    const target = db
      .prepare(`SELECT id, full_name, role, status FROM users WHERE id = ?`)
      .get(userId) as
      | { id: string; full_name: string; role: UserRole; status: UserStatus }
      | undefined;

    if (!target) {
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    const nextRole = (body?.role || target.role) as UserRole;
    const nextStatus = (body?.status || target.status) as UserStatus;
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE users SET role = ?, status = ?, updated_at = ? WHERE id = ?`
    ).run(nextRole, nextStatus, now, userId);

    if (Array.isArray(body?.destination_ids)) {
      db.prepare(`DELETE FROM manager_destinations WHERE user_id = ?`).run(
        userId
      );
      const insertAssign = db.prepare(
        `INSERT OR IGNORE INTO manager_destinations (id, user_id, destination_id, assigned_at) VALUES (?, ?, ?, ?)`
      );
      for (const destId of body.destination_ids) {
        insertAssign.run(crypto.randomUUID(), userId, String(destId), now);
      }
    }

    recordAuditLog({
      actorId: auth.user.id,
      action: "UPDATE_USER",
      entityType: "user",
      entityId: userId,
      entityLabel: target.full_name,
      beforeData: { role: target.role, status: target.status },
      afterData: {
        role: nextRole,
        status: nextStatus,
        destination_ids: body?.destination_ids,
      },
    });

    return NextResponse.json({
      id: userId,
      role: nextRole,
      status: nextStatus,
    });
  } catch (err) {
    console.error("PATCH /api/v1/admin/users error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui pengguna." },
      { status: 500 }
    );
  }
}
