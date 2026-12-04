import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { slugify } from "@/lib/crypto";
import { listCategories, listRegions, recordAuditLog } from "@/lib/queries";

export async function GET() {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  return NextResponse.json({
    categories: listCategories(false),
    regions: listRegions(),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const kind = body?.kind;
    const db = getDb();

    if (kind === "category") {
      const name = String(body?.name || "").trim();
      const description = String(body?.description || "").trim() || null;
      const icon = String(body?.icon || "place").trim();
      if (!name) {
        return NextResponse.json(
          { error: "Nama kategori wajib diisi." },
          { status: 400 }
        );
      }
      const id = `cat-${slugify(name)}`;
      db.prepare(
        `INSERT INTO categories (id, name, slug, description, icon, is_active) VALUES (?, ?, ?, ?, ?, 1)`
      ).run(id, name, slugify(name), description, icon);

      recordAuditLog({
        actorId: auth.user.id,
        action: "CREATE_CATEGORY",
        entityType: "category",
        entityId: id,
        entityLabel: name,
      });

      return NextResponse.json({ id, name }, { status: 201 });
    }

    if (kind === "region") {
      const name = String(body?.name || "").trim();
      const regionType = String(body?.region_type || "Kabupaten").trim();
      if (!name) {
        return NextResponse.json(
          { error: "Nama wilayah wajib diisi." },
          { status: 400 }
        );
      }
      const id = `reg-${crypto.randomUUID().slice(0, 6)}`;
      db.prepare(
        `INSERT INTO regions (id, name, region_type, province, created_at) VALUES (?, ?, ?, 'Lampung', ?)`
      ).run(id, name, regionType, new Date().toISOString());

      recordAuditLog({
        actorId: auth.user.id,
        action: "CREATE_REGION",
        entityType: "region",
        entityId: id,
        entityLabel: name,
      });

      return NextResponse.json({ id, name, region_type: regionType }, { status: 201 });
    }

    return NextResponse.json(
      { error: "Jenis taksonomi tidak dikenali." },
      { status: 400 }
    );
  } catch (err) {
    console.error("POST /api/v1/admin/taxonomy error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan data kategori/wilayah (kemungkinan duplikat)." },
      { status: 400 }
    );
  }
}
