import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  buildAssetKey,
  createMultipartUpload,
  isR2Configured,
} from "@/lib/r2";
import { ACCEPTED_MIME, MAX_FILE_BYTES, PLAN_LIMITS } from "@/lib/plans";

const schema = z.object({
  galleryId: z.string().min(1),
  filename: z.string().min(1).max(255),
  mimeType: z.string().min(1),
  sizeBytes: z.number().int().positive().max(MAX_FILE_BYTES),
});

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!isR2Configured()) {
      return NextResponse.json(
        { error: "Storage is not configured. Set R2 env vars." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid upload request" }, { status: 400 });
    }

    const { galleryId, filename, mimeType, sizeBytes } = parsed.data;

    const user = await db.user.findUnique({ where: { id: session.user.id } });
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const gallery = await db.gallery.findFirst({
      where: { id: galleryId, userId: user.id },
    });
    if (!gallery) {
      return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
    }

    const remaining = user.storageLimit - user.storageUsed;
    if (BigInt(sizeBytes) > remaining) {
      return NextResponse.json(
        { error: "Not enough storage remaining on your plan" },
        { status: 403 }
      );
    }

    if (
      !ACCEPTED_MIME.includes(mimeType) &&
      !mimeType.startsWith("image/") &&
      !mimeType.startsWith("video/")
    ) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
    }

    const asset = await db.asset.create({
      data: {
        galleryId,
        filename,
        mimeType,
        sizeBytes: BigInt(sizeBytes),
        r2Key: `pending/${user.id}/${Date.now()}-${filename}`,
        status: "PROCESSING",
      },
    });

    const key = buildAssetKey(user.id, asset.id, filename);
    await db.asset.update({
      where: { id: asset.id },
      data: { r2Key: key },
    });

    const multipart = await createMultipartUpload(key, mimeType);

    return NextResponse.json({
      assetId: asset.id,
      key,
      uploadId: multipart.uploadId,
      storageUsed: user.storageUsed.toString(),
      storageLimit: user.storageLimit.toString(),
      plan: user.planTier,
      planLabel: PLAN_LIMITS[user.planTier].label,
    });
  } catch (error) {
    console.error("Upload create failed:", error);
    return NextResponse.json({ error: "Unable to start upload" }, { status: 500 });
  }
}
