import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { listAuditLogs } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") || "100") || 100;
  return NextResponse.json({ items: listAuditLogs(limit) });
}
