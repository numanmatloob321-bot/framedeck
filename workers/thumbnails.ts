import sharp from "sharp";
import { db } from "@/lib/db";
import {
  buildThumbKey,
  getObjectBuffer,
  isR2Configured,
  putObjectBuffer,
} from "@/lib/r2";

const SIZES = [
  { name: "256" as const, edge: 256, field: "thumbSmall" as const },
  { name: "1024" as const, edge: 1024, field: "thumbMedium" as const },
  { name: "2048" as const, edge: 2048, field: "thumbLarge" as const },
];

export async function processThumbnail(assetId: string) {
  const asset = await db.asset.findUnique({
    where: { id: assetId },
    include: { gallery: { select: { userId: true } } },
  });

  if (!asset) return;

  if (!isR2Configured()) {
    await db.asset.update({
      where: { id: assetId },
      data: { status: "FAILED" },
    });
    return;
  }

  try {
    if (!asset.mimeType.startsWith("image/")) {
      // Video/RAW/PDF: mark ready without image thumbs for now.
      await db.asset.update({
        where: { id: assetId },
        data: { status: "READY" },
      });
      return;
    }

    const original = await getObjectBuffer(asset.r2Key);
    const meta = await sharp(original).metadata();
    const updates: Record<string, string> = {};

    for (const size of SIZES) {
      const buffer = await sharp(original)
        .rotate()
        .resize({
          width: size.edge,
          height: size.edge,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toBuffer();

      const key = buildThumbKey(assetId, size.name);
      await putObjectBuffer(key, buffer, "image/webp");
      updates[size.field] = key;
    }

    await db.asset.update({
      where: { id: assetId },
      data: {
        ...updates,
        width: meta.width,
        height: meta.height,
        status: "READY",
      },
    });
  } catch (error) {
    console.error("Thumbnail processing failed:", assetId, error);
    await db.asset.update({
      where: { id: assetId },
      data: { status: "FAILED" },
    });
  }
}
