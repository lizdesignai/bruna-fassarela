import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/session";
import { isDatabaseConfigured } from "@/lib/db";
import { getAnalyticsOverview } from "@/lib/db/repository";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const overview = await getAnalyticsOverview();
  return NextResponse.json({
    isDemoMode: !isDatabaseConfigured(),
    overview,
  });
}
