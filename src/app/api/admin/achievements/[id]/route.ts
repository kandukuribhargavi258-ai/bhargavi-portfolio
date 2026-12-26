import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { handleApiError, revalidatePortfolio } from "@/lib/api-utils";
import { requireAdminSession } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { achievementSchema } from "@/lib/validation";
import type { AchievementCategory } from "@/types/portfolio";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = achievementSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid achievement data." },
        { status: 400 }
      );
    }
    const payload = {
      ...parsed.data,
      ...(parsed.data.category ? { category: parsed.data.category as AchievementCategory } : {}),
    };
    const updated = await getRepo().updateAchievement(id, payload);
    if (!updated) {
      return NextResponse.json({ error: "Achievement not found." }, { status: 404 });
    }
    revalidatePortfolio();
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const ok = await getRepo().deleteAchievement(id);
    if (!ok) {
      return NextResponse.json({ error: "Achievement not found." }, { status: 404 });
    }
    revalidatePortfolio();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
