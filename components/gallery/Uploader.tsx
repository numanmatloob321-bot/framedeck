"use client";

import { useEffect, useMemo, useState } from "react";
import Uppy from "@uppy/core";
import AwsS3 from "@uppy/aws-s3";
import Dashboard from "@uppy/react/dashboard";
import type { Body, Meta, UppyFile } from "@uppy/core";
import { Progress } from "@/components/ui/progress";
import { formatBytes } from "@/lib/format";
import "@uppy/core/css/style.min.css";
import "@uppy/dashboard/css/style.min.css";

type UploaderProps = {
  galleryId: string;
  storageUsed: number;
  storageLimit: number;
  onComplete?: () => void;
};

type FileMeta = Meta & {
  assetId?: string;
  key?: string;
};

export function Uploader({
  galleryId,
  storageUsed,
  storageLimit,
  onComplete,
}: UploaderProps) {
  const [used, setUsed] = useState(storageUsed);

  const uppy = useMemo(() => {
    const instance = new Uppy<FileMeta, Body>({
      id: `gallery-${galleryId}`,
      autoProceed: true,
      restrictions: {
        maxFileSize: 5 * 1024 ** 3,
        allowedFileTypes: [
          ".jpg",
          ".jpeg",
          ".png",
          ".heic",
          ".webp",
          ".tiff",
          ".tif",
          ".dng",
          ".cr2",
          ".nef",
          ".raw",
          ".mp4",
          ".mov",
          ".m4v",
          ".pdf",
          ".psd",
        ],
      },
    });

    instance.use(AwsS3, {
      shouldUseMultipart: true,
      async createMultipartUpload(file: UppyFile<FileMeta, Body>) {
        const res = await fetch("/api/uploads/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            galleryId,
            filename: file.name,
            mimeType: file.type || "application/octet-stream",
            sizeBytes: file.size,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to create upload");

        instance.setFileMeta(file.id, {
          assetId: data.assetId,
          key: data.key,
        });
        setUsed(Number(data.storageUsed));

        return { uploadId: data.uploadId, key: data.key };
      },
      async listParts(file: UppyFile<FileMeta, Body>, opts: { uploadId?: string }) {
        if (!opts.uploadId) return [];
        const assetId = file.meta.assetId as string;
        const res = await fetch("/api/uploads/list-parts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assetId, uploadId: opts.uploadId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to list parts");
        return data.parts;
      },
      async signPart(
        file: UppyFile<FileMeta, Body>,
        partData: { uploadId: string; partNumber: number }
      ) {
        const assetId = file.meta.assetId as string;
        const res = await fetch("/api/uploads/sign-part", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assetId,
            uploadId: partData.uploadId,
            partNumber: partData.partNumber,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to sign part");
        return { url: data.url as string };
      },
      async completeMultipartUpload(
        file: UppyFile<FileMeta, Body>,
        opts: {
          uploadId: string;
          parts: { ETag?: string | null; PartNumber?: number | null }[];
        }
      ) {
        const assetId = file.meta.assetId as string;
        const res = await fetch("/api/uploads/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assetId,
            uploadId: opts.uploadId,
            parts: opts.parts.map((part) => ({
              ETag: part.ETag!,
              PartNumber: part.PartNumber!,
            })),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to complete upload");
        setUsed((prev) => prev + (file.size || 0));
        onComplete?.();
        return { location: data.assetId as string };
      },
      async abortMultipartUpload(
        file: UppyFile<FileMeta, Body>,
        opts: { uploadId?: string }
      ) {
        const assetId = file.meta.assetId as string | undefined;
        if (!assetId || !opts.uploadId) return;
        await fetch("/api/uploads/abort", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assetId, uploadId: opts.uploadId }),
        });
      },
    });

    return instance;
  }, [galleryId, onComplete]);

  useEffect(() => {
    return () => {
      uppy.destroy();
    };
  }, [uppy]);

  const pct = Math.min(100, Math.round((used / storageLimit) * 100));

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>Storage used</span>
          <span>
            {formatBytes(used)} / {formatBytes(storageLimit)}
          </span>
        </div>
        <Progress value={pct} />
      </div>
      <div className="overflow-hidden rounded-xl border border-border/60 [&_.uppy-Dashboard-inner]:!bg-background [&_.uppy-Dashboard-inner]:!border-0">
        <Dashboard
          uppy={uppy}
          proudlyDisplayPoweredByUppy={false}
          height={360}
          theme="dark"
          note="Images, video, PDF, PSD up to 5GB each"
        />
      </div>
    </div>
  );
}
