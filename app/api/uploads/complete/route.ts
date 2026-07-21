import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { completeMultipartUpload } from "@/lib/r2";
import { enqueueThumbnail } from "@/lib/queue";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  assetId: z.string().min(1),
  uploadId: z.string().min(1),
  parts: z.array(
    z.object({
      ETag: z.string(),
      PartNumber: z.number().int().positive(),
    })
  ),
});

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const asset = await db.asset.findFirst({
      where: {
        id: parsed.data.assetId,
        gallery: { userId: session.user.id },
      },
      include: { gallery: true },
    });

    if (!asset) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    await completeMultipartUpload(
      asset.r2Key,
      parsed.data.uploadId,
      parsed.data.parts
    );

    await db.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: session.user!.id },
        data: { storageUsed: { increment: asset.sizeBytes } },
      });
    });

    await enqueueThumbnail(asset.id);

    await logActivity({
      userId: session.user.id,
      type: "ASSET_UPLOADED",
      message: `Uploaded ${asset.filename}`,
      meta: { assetId: asset.id, galleryId: asset.galleryId },
    });

    return NextResponse.json({ ok: true, assetId: asset.id });
  } catch (error) {
    console.error("Upload complete failed:", error);
    return NextResponse.json({ error: "Unable to complete upload" }, { status: 500 });
  }
}
