import { NextResponse } from "next/server";
import { listRegions } from "@/lib/queries";

export async function GET() {
  try {
    return NextResponse.json({ items: listRegions() });
  } catch (err) {
    console.error("GET /api/v1/regions error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar wilayah." },
      { status: 500 }
    );
  }
}
