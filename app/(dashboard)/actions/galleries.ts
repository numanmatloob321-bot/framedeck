"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { PLAN_LIMITS } from "@/lib/plans";
import { deleteObject } from "@/lib/r2";
import { logActivity } from "@/lib/activity";

const nameSchema = z.string().min(1).max(120);

export async function createGallery(input: {
  name: string;
  parentId?: string | null;
}) {
  const user = await requireUser();
  const name = nameSchema.parse(input.name.trim());

  if (!input.parentId) {
    const topLevel = await db.gallery.count({
      where: { userId: user.id, parentId: null },
    });
    const limit = PLAN_LIMITS[user.planTier].maxGalleries;
    if (limit !== null && topLevel >= limit) {
      return {
        error: `Free plan allows ${limit} galleries. Upgrade to create more.`,
      };
    }
  }

  if (input.parentId) {
    const parent = await db.gallery.findFirst({
      where: { id: input.parentId, userId: user.id },
    });
    if (!parent) return { error: "Parent gallery not found" };
  }

  const gallery = await db.gallery.create({
    data: {
      userId: user.id,
      name,
      parentId: input.parentId ?? null,
    },
  });

  await logActivity({
    userId: user.id,
    type: "GALLERY_CREATED",
    message: `Created gallery ${gallery.name}`,
    meta: { galleryId: gallery.id },
  });

  revalidatePath("/dashboard/galleries");
  if (input.parentId) {
    revalidatePath(`/dashboard/galleries/${input.parentId}`);
  }

  return { gallery };
}

export async function renameGallery(galleryId: string, name: string) {
  const user = await requireUser();
  const parsed = nameSchema.parse(name.trim());

  const gallery = await db.gallery.findFirst({
    where: { id: galleryId, userId: user.id },
  });
  if (!gallery) return { error: "Gallery not found" };

  await db.gallery.update({
    where: { id: galleryId },
    data: { name: parsed },
  });

  revalidatePath("/dashboard/galleries");
  revalidatePath(`/dashboard/galleries/${galleryId}`);
  return { success: true };
}

export async function deleteGallery(galleryId: string) {
  const user = await requireUser();
  const gallery = await db.gallery.findFirst({
    where: { id: galleryId, userId: user.id },
    include: { assets: true },
  });
  if (!gallery) return { error: "Gallery not found" };

  let freed = BigInt(0);
  for (const asset of gallery.assets) {
    freed += asset.sizeBytes;
    await deleteObject(asset.r2Key).catch(() => undefined);
    if (asset.thumbSmall) await deleteObject(asset.thumbSmall).catch(() => undefined);
    if (asset.thumbMedium) await deleteObject(asset.thumbMedium).catch(() => undefined);
    if (asset.thumbLarge) await deleteObject(asset.thumbLarge).catch(() => undefined);
  }

  await db.$transaction(async (tx) => {
    await tx.gallery.delete({ where: { id: galleryId } });
    if (freed > BigInt(0)) {
      await tx.user.update({
        where: { id: user.id },
        data: { storageUsed: { decrement: freed } },
      });
    }
  });

  revalidatePath("/dashboard/galleries");
  return { success: true };
}

export async function setGalleryCover(galleryId: string, assetId: string) {
  const user = await requireUser();
  const gallery = await db.gallery.findFirst({
    where: { id: galleryId, userId: user.id },
    include: { assets: { where: { id: assetId } } },
  });
  if (!gallery || gallery.assets.length === 0) {
    return { error: "Asset not found in gallery" };
  }

  await db.gallery.update({
    where: { id: galleryId },
    data: { coverAssetId: assetId },
  });

  revalidatePath(`/dashboard/galleries/${galleryId}`);
  return { success: true };
}
