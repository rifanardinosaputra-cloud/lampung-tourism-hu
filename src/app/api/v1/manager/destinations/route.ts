import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getManagerAssignedDestinations, listDestinations } from "@/lib/queries";

export async function GET() {
  const auth = await requireRole(["manager", "admin"]);
  if (auth.error) return auth.error;

  const items =
    auth.user.role === "admin"
      ? listDestinations({ includeAllStatuses: true, limit: 50 }).items
      : getManagerAssignedDestinations(auth.user.id);

  return NextResponse.json({ items });
}
