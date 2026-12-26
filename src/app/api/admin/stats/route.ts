import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-utils";
import { requireAdminSession } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminSession();
    const stats = await getRepo().getDashboardStats();
    return NextResponse.json(stats, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return handleApiError(err);
  }
}
