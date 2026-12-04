import { NextRequest, NextResponse } from "next/server";
import {
  getDestinationBySlug,
  getRelatedDestinations,
} from "@/lib/queries";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const destination = getDestinationBySlug(slug, false);
    if (!destination) {
      return NextResponse.json(
        { error: "Destinasi tidak ditemukan atau belum diterbitkan." },
        { status: 404 }
      );
    }

    const related = getRelatedDestinations(
      destination.id,
      destination.region_id,
      destination.category_id
    );

    return NextResponse.json({ destination, related });
  } catch (err) {
    console.error("GET /api/v1/destinations/[slug] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat detail destinasi." },
      { status: 500 }
    );
  }
}
