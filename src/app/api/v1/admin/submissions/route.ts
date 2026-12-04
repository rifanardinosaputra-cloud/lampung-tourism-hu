import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { listSubmissions } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "all";
  const items = listSubmissions({ status });
  return NextResponse.json({ items });
}
