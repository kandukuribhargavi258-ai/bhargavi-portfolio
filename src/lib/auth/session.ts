import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getStorageMode } from "@/lib/db/mode";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const SESSION_COOKIE_NAME = "kb_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSession {
  userId: string;
  email: string;
  name: string;
  mode: "supabase" | "sqlite";
}

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 24) {
    return envSecret;
  }

  // Persist a cryptographically strong generated secret inside data/.session_secret
  // so sessions remain valid across server restarts in local mode without hardcoding secrets.
  const dataDir = path.join(process.cwd(), "data");
  const secretPath = path.join(dataDir, ".session_secret");
  try {
    if (fs.existsSync(secretPath)) {
      const existing = fs.readFileSync(secretPath, "utf8").trim();
      if (existing.length >= 32) return existing;
    }
    fs.mkdirSync(dataDir, { recursive: true });
    const generated = crypto.randomBytes(48).toString("hex");
    fs.writeFileSync(secretPath, generated, { mode: 0o600 });
    return generated;
  } catch {
    // Ephemeral fallback if filesystem is read-only
    return crypto
      .createHash("sha256")
      .update(process.cwd() + "-kb-portfolio-ephemeral")
      .digest("hex");
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith("scrypt:")) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 3) return false;
  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, "hex");
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(payload: {
  userId: string;
  email: string;
  name: string;
}): string {
  const fullPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    iat: Math.floor(Date.now() / 1000),
  };
  const payloadB64 = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const signature = signPayload(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(
  token: string
): { userId: string; email: string; name: string } | null {
  if (!token || !token.includes(".")) return null;
  const [payloadB64, signature] = token.split(".");
  if (!payloadB64 || !signature) return null;

  const expected = signPayload(payloadB64);
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { userId: string; email: string; name: string; exp: number };
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!parsed.userId || !parsed.email) return null;
    return { userId: parsed.userId, email: parsed.email, name: parsed.name || "Admin" };
  } catch {
    return null;
  }
}

export async function setLocalSessionCookie(token: string, isSecure = false) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearLocalSessionCookie(isSecure = false) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: 0,
  });
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const mode = getStorageMode();

  if (mode === "supabase") {
    try {
      const supabase = await createSupabaseServerClient();
      // Get verified user and explicit access token so admin_users RLS always sees auth.jwt()
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      if (error || !user || !user.email) return null;

      const {
        data: { session },
      } = await supabase.auth.getSession();

      const adminCheckClient = session?.access_token
        ? createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
              auth: { persistSession: false, autoRefreshToken: false },
              global: {
                headers: {
                  Authorization: `Bearer ${session.access_token}`,
                },
              },
            }
          )
        : supabase;

      // Verify user exists in admin_users table and is active
      const { data: adminRow, error: adminErr } = await adminCheckClient
        .from("admin_users")
        .select("id, email, name, is_active")
        .ilike("email", user.email)
        .eq("is_active", true)
        .maybeSingle();

      if (adminErr || !adminRow) return null;
      return {
        userId: user.id,
        email: adminRow.email,
        name: adminRow.name || "Kandukuri Bhargavi",
        mode: "supabase",
      };
    } catch {
      return null;
    }
  }

  // Local SQLite mode
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const verified = verifySessionToken(token);
  if (!verified) return null;
  return {
    ...verified,
    mode: "sqlite",
  };
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
