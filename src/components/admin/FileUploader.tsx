"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";

interface FileUploaderProps {
  folder: "profile" | "projects" | "certificates" | "resume";
  accept: string;
  label: string;
  hint?: string;
  onUploaded: (result: {
    url: string;
    fileName: string;
    originalName: string;
    fileType: "image" | "pdf";
    sizeBytes: number;
  }) => void;
  onError: (message: string) => void;
}

export function FileUploader({
  folder,
  accept,
  label,
  hint,
  onUploaded,
  onError,
}: FileUploaderProps) {
  const [uploading, setUploading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        url?: string;
        fileName?: string;
        originalName?: string;
        fileType?: "image" | "pdf";
        sizeBytes?: number;
        error?: string;
      };
      if (!res.ok || !data.url) {
        onError(data.error || "Upload failed.");
        return;
      }
      onUploaded({
        url: data.url,
        fileName: data.fileName ?? "",
        originalName: data.originalName ?? file.name,
        fileType: data.fileType ?? "image",
        sizeBytes: data.sizeBytes ?? file.size,
      });
    } catch {
      onError("Network error during upload.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <label className="group flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[#8061A8]/35 bg-[#F1ECFF]/45 px-4 py-3 text-xs font-semibold text-[#8061A8] transition-colors hover:border-[#8061A8] hover:bg-[#F1ECFF]">
      {uploading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Upload className="h-4 w-4" />
      )}
      <span>{uploading ? "Uploading…" : label}</span>
      {hint ? <span className="hidden font-normal text-[#7B6586] sm:inline">({hint})</span> : null}
      <input
        type="file"
        accept={accept}
        onChange={handleChange}
        disabled={uploading}
        className="sr-only"
      />
    </label>
  );
}
