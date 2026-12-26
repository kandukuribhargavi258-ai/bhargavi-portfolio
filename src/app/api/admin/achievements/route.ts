import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { handleApiError, revalidatePortfolio } from "@/lib/api-utils";
import { requireAdminSession } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { achievementSchema } from "@/lib/validation";
import type { AchievementCategory } from "@/types/portfolio";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminSession();
    const items = await getRepo().listAchievements(false);
    return NextResponse.json(items);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = achievementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid achievement data." },
        { status: 400 }
      );
    }
    const created = await getRepo().createAchievement({
      ...parsed.data,
      category: parsed.data.category as AchievementCategory,
    });
    revalidatePortfolio();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
