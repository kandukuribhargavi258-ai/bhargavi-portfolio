import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getLocalUploadPath } from "@/lib/storage";

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ folder: string; filename: string }> }
) {
  const { folder, filename } = await context.params;
  const fullPath = getLocalUploadPath(folder, filename);
  if (!fullPath) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const ext = path.extname(filename).toLowerCase();
  const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";
  const fileBuffer = fs.readFileSync(fullPath);
  const wantsDownload = request.nextUrl.searchParams.get("download") === "1";

  const headers: Record<string, string> = {
    "Content-Type": contentType,
    "Content-Length": String(fileBuffer.length),
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=3600",
  };

  if (wantsDownload) {
    const safeDownloadName = filename.replace(/^\d+-[a-f0-9]+-/, "");
    headers["Content-Disposition"] = `attachment; filename="${safeDownloadName}"`;
  } else if (ext === ".pdf") {
    headers["Content-Disposition"] = "inline";
  }

  return new NextResponse(fileBuffer, { status: 200, headers });
}
