import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { handleApiError } from "@/lib/api-utils";
import { requireAdminSession } from "@/lib/auth/session";
import { saveUploadedFile, type UploadFolder } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    await requireAdminSession();
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") ?? "projects");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please select a file to upload." }, { status: 400 });
    }

    const folder = (["profile", "projects", "certificates", "resume"].includes(folderRaw)
      ? folderRaw
      : "projects") as UploadFolder;

    if (folder === "profile" && !file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Profile photo must be an image (JPG, PNG, WebP, or GIF)." },
        { status: 400 }
      );
    }

    if (folder === "resume" && file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Resume must be uploaded as a PDF file." },
        { status: 400 }
      );
    }

    const result = await saveUploadedFile(file, folder);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
