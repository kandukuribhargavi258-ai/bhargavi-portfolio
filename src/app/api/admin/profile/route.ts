import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { handleApiError, revalidatePortfolio } from "@/lib/api-utils";
import { requireAdminSession } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { profileSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminSession();
    const profile = await getRepo().getProfile();
    return NextResponse.json(profile);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
        { status: 400 }
      );
    }
    const updated = await getRepo().updateProfile(parsed.data);
    revalidatePortfolio();
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
