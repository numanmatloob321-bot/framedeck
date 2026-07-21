"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { deleteObject } from "@/lib/r2";

export async function deleteAssets(assetIds: string[]) {
  const user = await requireUser();
  const ids = z.array(z.string().min(1)).min(1).parse(assetIds);

  const assets = await db.asset.findMany({
    where: {
      id: { in: ids },
      gallery: { userId: user.id },
    },
  });

  if (assets.length === 0) return { error: "No assets found" };

  let freed = BigInt(0);
  for (const asset of assets) {
    freed += asset.sizeBytes;
    await deleteObject(asset.r2Key).catch(() => undefined);
    if (asset.thumbSmall) await deleteObject(asset.thumbSmall).catch(() => undefined);
    if (asset.thumbMedium) await deleteObject(asset.thumbMedium).catch(() => undefined);
    if (asset.thumbLarge) await deleteObject(asset.thumbLarge).catch(() => undefined);
  }

  const galleryId = assets[0].galleryId;

  await db.$transaction(async (tx) => {
    await tx.asset.deleteMany({ where: { id: { in: assets.map((a) => a.id) } } });
    await tx.user.update({
      where: { id: user.id },
      data: { storageUsed: { decrement: freed } },
    });
  });

  revalidatePath(`/dashboard/galleries/${galleryId}`);
  return { success: true };
}

export async function moveAssets(assetIds: string[], targetGalleryId: string) {
  const user = await requireUser();
  const ids = z.array(z.string().min(1)).min(1).parse(assetIds);

  const target = await db.gallery.findFirst({
    where: { id: targetGalleryId, userId: user.id },
  });
  if (!target) return { error: "Target gallery not found" };

  const assets = await db.asset.findMany({
    where: { id: { in: ids }, gallery: { userId: user.id } },
  });
  if (assets.length === 0) return { error: "No assets found" };

  const sourceGalleryId = assets[0].galleryId;

  await db.asset.updateMany({
    where: { id: { in: assets.map((a) => a.id) } },
    data: { galleryId: targetGalleryId },
  });

  revalidatePath(`/dashboard/galleries/${sourceGalleryId}`);
  revalidatePath(`/dashboard/galleries/${targetGalleryId}`);
  return { success: true };
}

export async function tagAssets(assetIds: string[], tags: string[]) {
  const user = await requireUser();
  const ids = z.array(z.string().min(1)).min(1).parse(assetIds);
  const cleanTags = tags.map((t) => t.trim()).filter(Boolean).slice(0, 20);

  const assets = await db.asset.findMany({
    where: { id: { in: ids }, gallery: { userId: user.id } },
  });
  if (assets.length === 0) return { error: "No assets found" };

  await Promise.all(
    assets.map((asset) =>
      db.asset.update({
        where: { id: asset.id },
        data: { tags: Array.from(new Set([...asset.tags, ...cleanTags])) },
      })
    )
  );

  revalidatePath(`/dashboard/galleries/${assets[0].galleryId}`);
  return { success: true };
}

export async function renameAsset(assetId: string, filename: string) {
  const user = await requireUser();
  const name = z.string().min(1).max(255).parse(filename.trim());

  const asset = await db.asset.findFirst({
    where: { id: assetId, gallery: { userId: user.id } },
  });
  if (!asset) return { error: "Asset not found" };

  await db.asset.update({
    where: { id: assetId },
    data: { filename: name },
  });

  revalidatePath(`/dashboard/galleries/${asset.galleryId}`);
  return { success: true };
}
