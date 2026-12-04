import { NextRequest, NextResponse } from "next/server";
import { listMapDestinations } from "@/lib/queries";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || undefined;
    const category = searchParams.get("category") || undefined;
    const region = searchParams.get("region") || undefined;

    const items = listMapDestinations({ q, category, region });
    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/v1/map/destinations error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data peta destinasi." },
      { status: 500 }
    );
  }
}
