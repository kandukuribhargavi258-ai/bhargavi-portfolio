import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isHttpsRequest } from "@/lib/api-utils";
import {
  createSessionToken,
  setLocalSessionCookie,
  verifyPassword,
} from "@/lib/auth/session";
import { getStorageMode, sqliteRepo } from "@/lib/db";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login credentials." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const mode = getStorageMode();

    if (mode === "supabase") {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user || !data.user.email || !data.session?.access_token) {
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
      }

      // Query admin_users with the fresh access token explicitly attached so RLS
      // evaluates auth.jwt() as the newly signed-in user rather than anon.
      const authedCheckClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            headers: {
              Authorization: `Bearer ${data.session.access_token}`,
            },
          },
        }
      );

      const { data: adminRow, error: adminErr } = await authedCheckClient
        .from("admin_users")
        .select("id, email, name, is_active")
        .ilike("email", data.user.email)
        .eq("is_active", true)
        .maybeSingle();

      if (adminErr || !adminRow) {
        if (adminErr) {
          console.error("Admin check error:", adminErr.code, adminErr.message);
        }
        await supabase.auth.signOut();
        const reason = adminErr
          ? `Database check failed (${adminErr.code || "err"}: ${adminErr.message}).`
          : `No active row in public.admin_users matched "${data.user.email}".`;
        return NextResponse.json(
          { error: `This account is not authorized to access the admin dashboard. ${reason}` },
          { status: 403 }
        );
      }

      return NextResponse.json({
        user: {
          userId: data.user.id,
          email: adminRow.email,
          name: adminRow.name,
          mode: "supabase",
        },
      });
    }

    // Local SQLite mode
    if (sqliteRepo.countAdmins() === 0) {
      return NextResponse.json(
        {
          error:
            "No admin account has been configured yet. Run `npm run admin:create` in your terminal to create your secure admin account.",
        },
        { status: 403 }
      );
    }

    const admin = sqliteRepo.findAdminByEmail(email);
    if (!admin || !verifyPassword(password, admin.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = createSessionToken({
      userId: admin.id,
      email: admin.email,
      name: admin.name,
    });
    await setLocalSessionCookie(token, isHttpsRequest(request));

    return NextResponse.json({
      user: {
        userId: admin.id,
        email: admin.email,
        name: admin.name,
        mode: "sqlite",
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
