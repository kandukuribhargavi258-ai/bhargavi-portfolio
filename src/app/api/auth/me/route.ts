import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/session";
import { getStorageMode, sqliteRepo } from "@/lib/db";

export async function GET() {
  const mode = getStorageMode();
  const session = await getAdminSession();
  const needsAdminSetup = mode === "sqlite" ? sqliteRepo.countAdmins() === 0 : false;
  return NextResponse.json({
    authenticated: Boolean(session),
    user: session,
    mode,
    needsAdminSetup,
  });
}
