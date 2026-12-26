import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isHttpsRequest } from "@/lib/api-utils";
import { clearLocalSessionCookie } from "@/lib/auth/session";
import { getStorageMode } from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    if (getStorageMode() === "supabase") {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } else {
      await clearLocalSessionCookie(isHttpsRequest(request));
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
