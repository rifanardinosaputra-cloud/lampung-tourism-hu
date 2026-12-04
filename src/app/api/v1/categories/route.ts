import { NextResponse } from "next/server";
import { listCategories } from "@/lib/queries";

export async function GET() {
  try {
    return NextResponse.json({ items: listCategories(true) });
  } catch (err) {
    console.error("GET /api/v1/categories error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar kategori." },
      { status: 500 }
    );
  }
}
