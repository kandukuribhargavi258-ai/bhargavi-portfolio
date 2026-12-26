import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_PDF_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_PDF_SIZE_BYTES,
} from "@/lib/constants";
import { getStorageMode } from "@/lib/db/mode";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type UploadFolder = "profile" | "projects" | "certificates" | "resume";

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

const ALLOWED_FOLDERS: UploadFolder[] = ["profile", "projects", "certificates", "resume"];

export interface UploadResult {
  url: string;
  fileName: string;
  originalName: string;
  fileType: "image" | "pdf";
  sizeBytes: number;
  storagePath: string;
}

function sanitizeBaseName(name: string): string {
  const base = path.parse(name).name.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/-+/g, "-");
  return base.slice(0, 48) || "file";
}

function validateFile(file: File): { fileType: "image" | "pdf"; ext: string } {
  const mime = file.type;
  if ((ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)) {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error("Image file must be 5 MB or smaller.");
    }
    return { fileType: "image", ext: EXTENSION_BY_MIME[mime] ?? ".png" };
  }

  if ((ALLOWED_PDF_MIME_TYPES as readonly string[]).includes(mime)) {
    if (file.size > MAX_PDF_SIZE_BYTES) {
      throw new Error("PDF file must be 10 MB or smaller.");
    }
    return { fileType: "pdf", ext: ".pdf" };
  }

  throw new Error("Unsupported file type. Allowed formats: JPG, PNG, WebP, GIF, or PDF.");
}

export async function saveUploadedFile(file: File, folder: UploadFolder): Promise<UploadResult> {
  if (!ALLOWED_FOLDERS.includes(folder)) {
    throw new Error("Invalid upload folder.");
  }

  const { fileType, ext } = validateFile(file);
  const safeBase = sanitizeBaseName(file.name);
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}-${safeBase}${ext}`;
  const storagePath = `${folder}/${uniqueName}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  if (getStorageMode() === "supabase") {
    const supabase = await createSupabaseServerClient();
    const bucket = fileType === "pdf" ? "portfolio-documents" : "portfolio-images";
    const { error } = await supabase.storage.from(bucket).upload(storagePath, bytes, {
      contentType: file.type,
      upsert: false,
    });
    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
    return {
      url: data.publicUrl,
      fileName: uniqueName,
      originalName: file.name,
      fileType,
      sizeBytes: file.size,
      storagePath: `${bucket}/${storagePath}`,
    };
  }

  // Local disk storage under data/uploads/
  const uploadDir = path.join(process.cwd(), "data", "uploads", folder);
  fs.mkdirSync(uploadDir, { recursive: true });
  const targetPath = path.join(uploadDir, uniqueName);
  fs.writeFileSync(targetPath, bytes);

  return {
    url: `/api/uploads/${folder}/${uniqueName}`,
    fileName: uniqueName,
    originalName: file.name,
    fileType,
    sizeBytes: file.size,
    storagePath: `${folder}/${uniqueName}`,
  };
}

export async function deleteUploadedFileByUrl(url: string): Promise<void> {
  if (!url) return;

  if (getStorageMode() === "supabase") {
    if (!url.includes(".supabase.co/storage/v1/object/public/")) return;
    try {
      const marker = "/storage/v1/object/public/";
      const after = url.split(marker)[1];
      if (!after) return;
      const [bucket, ...rest] = after.split("/");
      const objectPath = rest.join("/");
      if (!bucket || !objectPath) return;
      const supabase = await createSupabaseServerClient();
      await supabase.storage.from(bucket).remove([objectPath]);
    } catch {
      // Non-fatal cleanup
    }
    return;
  }

  if (!url.startsWith("/api/uploads/")) return;
  const relative = url.replace("/api/uploads/", "");
  const parts = relative.split("/");
  if (parts.length !== 2) return;
  const [folder, filename] = parts;
  if (!ALLOWED_FOLDERS.includes(folder as UploadFolder)) return;
  if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) return;
  const fullPath = path.join(process.cwd(), "data", "uploads", folder, filename);
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch {
    // Non-fatal cleanup
  }
}

export function getLocalUploadPath(folder: string, filename: string): string | null {
  if (!ALLOWED_FOLDERS.includes(folder as UploadFolder)) return null;
  if (!filename || filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
    return null;
  }
  const fullPath = path.join(process.cwd(), "data", "uploads", folder, filename);
  const resolvedRoot = path.resolve(process.cwd(), "data", "uploads");
  const resolvedFile = path.resolve(fullPath);
  if (!resolvedFile.startsWith(resolvedRoot)) return null;
  if (!fs.existsSync(resolvedFile)) return null;
  return resolvedFile;
}
