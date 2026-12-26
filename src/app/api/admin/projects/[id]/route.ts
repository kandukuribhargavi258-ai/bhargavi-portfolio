import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { handleApiError, revalidatePortfolio } from "@/lib/api-utils";
import { requireAdminSession } from "@/lib/auth/session";
import { getRepo } from "@/lib/db";
import { projectSchema } from "@/lib/validation";
import type { ProjectStatus } from "@/types/portfolio";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = projectSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid project data." },
        { status: 400 }
      );
    }
    const payload = {
      ...parsed.data,
      ...(parsed.data.status ? { status: parsed.data.status as ProjectStatus } : {}),
    };
    const updated = await getRepo().updateProject(id, payload);
    if (!updated) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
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
    const ok = await getRepo().deleteProject(id);
    if (!ok) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    revalidatePortfolio();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
