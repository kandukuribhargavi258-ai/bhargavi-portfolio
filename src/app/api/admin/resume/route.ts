import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { handleApiError, revalidatePortfolio } from "@/lib/api-utils";
import { requireAdminSession } from "@/lib/auth/session";
import { SEED_RESUME } from "@/lib/constants";
import { getRepo } from "@/lib/db";
import { deleteUploadedFileByUrl } from "@/lib/storage";
import { resumeSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminSession();
    const resume = await getRepo().getResume();
    return NextResponse.json(resume);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = resumeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid resume metadata." },
        { status: 400 }
      );
    }

    const current = await getRepo().getResume();
    if (current.file_url && current.file_url !== parsed.data.file_url) {
      await deleteUploadedFileByUrl(current.file_url);
    }

    const updated = await getRepo().updateResume(parsed.data);
    revalidatePortfolio();
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE() {
  try {
    await requireAdminSession();
    const current = await getRepo().getResume();
    if (current.file_url) {
      await deleteUploadedFileByUrl(current.file_url);
    }
    const reset = await getRepo().updateResume({
      title: SEED_RESUME.title,
      file_url: "",
      file_name: "",
      file_size_bytes: 0,
      summary_note: SEED_RESUME.summary_note,
    });
    revalidatePortfolio();
    return NextResponse.json(reset);
  } catch (err) {
    return handleApiError(err);
  }
}
