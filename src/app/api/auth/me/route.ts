import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/session";
import { getStorageMode, sqliteRepo } from "@/lib/db";
import { createSupabasePublicClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const mode = getStorageMode();
  const session = await getAdminSession();
  const needsAdminSetup = mode === "sqlite" ? sqliteRepo.countAdmins() === 0 : false;

  let dbCheck: Record<string, unknown> | null = null;
  if (mode === "supabase") {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
      const projectHost = url ? new URL(url).hostname : "";
      const keyPrefix = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").slice(0, 14);
      const client = createSupabasePublicClient();
      const [eduRes, profRes] = await Promise.all([
        client.from("education").select("id", { count: "exact", head: true }),
        client.from("profile").select("id").eq("id", 1).maybeSingle(),
      ]);
      dbCheck = {
        projectHost,
        keyPrefix,
        educationError: eduRes.error ? `${eduRes.error.code}: ${eduRes.error.message}` : null,
        educationCount: eduRes.count,
        profileError: profRes.error ? `${profRes.error.code}: ${profRes.error.message}` : null,
        profileFound: Boolean(profRes.data),
      };
    } catch (e) {
      dbCheck = { exception: e instanceof Error ? e.message : "unknown" };
    }
  }

  return NextResponse.json({
    authenticated: Boolean(session),
    user: session,
    mode,
    needsAdminSetup,
    dbCheck,
  });
}
