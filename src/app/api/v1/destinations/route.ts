import { NextRequest, NextResponse } from "next/server";
import { listDestinations } from "@/lib/queries";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || undefined;
    const category = searchParams.get("category") || undefined;
    const region = searchParams.get("region") || undefined;
    const sortParam = searchParams.get("sort");
    const sort = sortParam === "newest" ? "newest" : "az";
    const page = Number(searchParams.get("page") || "1") || 1;
    const limit = Number(searchParams.get("limit") || "9") || 9;

    const result = listDestinations({
      q,
      category,
      region,
      sort,
      page,
      limit,
      includeAllStatuses: false,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("GET /api/v1/destinations error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar destinasi wisata." },
      { status: 500 }
    );
  }
}
