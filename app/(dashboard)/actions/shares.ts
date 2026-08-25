"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import slugify from "slugify";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { PLAN_LIMITS } from "@/lib/plans";
import { logActivity } from "@/lib/activity";

const createShareSchema = z.object({
  galleryId: z.string().min(1),
  slug: z.string().min(3).max(80).optional(),
  clientName: z.string().max(120).optional().or(z.literal("")),
  message: z.string().max(1000).optional().or(z.literal("")),
  password: z.string().min(4).max(100).optional().or(z.literal("")),
  allowDownload: z.boolean(),
  allowComments: z.boolean(),
  allowVoting: z.boolean(),
  allowFavorites: z.boolean().optional(),
  showFilenames: z.boolean().optional(),
  requireGuestInfo: z.boolean().optional(),
  notifyOnActivity: z.boolean().optional(),
  expiresAt: z.string().optional().nullable(),
});

export type CreatedShare = {
  id: string;
  slug: string;
  clientName: string | null;
  title: string | null;
  galleryName: string;
};

async function allocateUniqueSlug(base: string) {
  const normalized =
    slugify(base, { lower: true, strict: true }) || nanoid(8);
  let slug = normalized;
  let attempt = 0;
  while (await db.share.findUnique({ where: { slug } })) {
    attempt += 1;
    slug = `${normalized}-${attempt}`;
  }
  return slug;
}

async function revalidateShareGalleries(galleryId: string) {
  revalidatePath(`/dashboard/galleries/${galleryId}`);
  const gallery = await db.gallery.findUnique({
    where: { id: galleryId },
    select: { parentId: true },
  });
  if (gallery?.parentId) {
    revalidatePath(`/dashboard/galleries/${gallery.parentId}`);
  }
}

const updateShareSchema = z.object({
  shareId: z.string().min(1),
  title: z.string().max(120).optional().nullable(),
  clientName: z.string().max(120).optional().nullable(),
  message: z.string().max(1000).optional().nullable(),
  slug: z.string().min(3).max(80).optional(),
  password: z.string().min(4).max(100).optional().or(z.literal("")),
  clearPassword: z.boolean().optional(),
  allowDownload: z.boolean().optional(),
  allowComments: z.boolean().optional(),
  allowVoting: z.boolean().optional(),
  allowFavorites: z.boolean().optional(),
  showFilenames: z.boolean().optional(),
  requireGuestInfo: z.boolean().optional(),
  notifyOnActivity: z.boolean().optional(),
  isActive: z.boolean().optional(),
  expiresAt: z.string().optional().nullable(),
});

export async function createShare(input: z.infer<typeof createShareSchema>) {
  const user = await requireUser();
  const parsed = createShareSchema.parse(input);
  const limits = PLAN_LIMITS[user.planTier];

  const gallery = await db.gallery.findFirst({
    where: { id: parsed.galleryId, userId: user.id },
  });
  if (!gallery) return { error: "Gallery not found" };

  if (parsed.password && !limits.passwordProtection) {
    return { error: "Password protection requires Pro or higher" };
  }

  if (parsed.expiresAt && !limits.shareExpiry) {
    return { error: "Share expiry requires Premium" };
  }

  const clients = await db.gallery.findMany({
    where: { parentId: gallery.id, userId: user.id },
    orderBy: { createdAt: "asc" },
  });
  const targets = clients.length > 0 ? clients : [gallery];
  const perClient = clients.length > 0;

  const passwordHash = parsed.password
    ? await bcrypt.hash(parsed.password, 10)
    : null;
  const expiresAt = parsed.expiresAt ? new Date(parsed.expiresAt) : null;
  const slugPrefix = parsed.slug?.trim() || "";

  const created: CreatedShare[] = [];

  for (const target of targets) {
    const slugBase =
      targets.length === 1 && slugPrefix
        ? slugPrefix
        : slugPrefix
          ? `${slugPrefix}-${target.name}`
          : `${target.name}-${nanoid(6)}`;

    const share = await db.share.create({
      data: {
        userId: user.id,
        galleryId: target.id,
        slug: await allocateUniqueSlug(slugBase),
        title: target.name,
        clientName: perClient
          ? target.name
          : parsed.clientName?.trim() || null,
        message: parsed.message || null,
        passwordHash,
        allowDownload: parsed.allowDownload,
        allowComments: parsed.allowComments,
        allowVoting: parsed.allowVoting,
        allowFavorites: parsed.allowFavorites ?? true,
        showFilenames: parsed.showFilenames ?? true,
        requireGuestInfo: parsed.requireGuestInfo ?? false,
        notifyOnActivity: parsed.notifyOnActivity ?? true,
        expiresAt,
      },
    });

    created.push({
      id: share.id,
      slug: share.slug,
      clientName: share.clientName,
      title: share.title,
      galleryName: target.name,
    });

    revalidatePath(`/dashboard/galleries/${target.id}`);
  }

  await logActivity({
    userId: user.id,
    type: "SHARE_CREATED",
    message:
      created.length === 1
        ? `Created share /s/${created[0].slug}`
        : `Created ${created.length} unique share links in ${gallery.name}`,
    meta: {
      shareIds: created.map((share) => share.id),
      galleryId: gallery.id,
    },
  });

  revalidatePath(`/dashboard/galleries/${gallery.id}`);
  revalidatePath("/dashboard/shares");
  return { shares: created };
}

export async function updateShare(input: z.infer<typeof updateShareSchema>) {
  const user = await requireUser();
  const parsed = updateShareSchema.parse(input);
  const limits = PLAN_LIMITS[user.planTier];

  const share = await db.share.findFirst({
    where: { id: parsed.shareId, userId: user.id },
  });
  if (!share) return { error: "Share not found" };

  if (parsed.password && !limits.passwordProtection) {
    return { error: "Password protection requires Pro or higher" };
  }

  if (parsed.expiresAt && !limits.shareExpiry) {
    return { error: "Share expiry requires Premium" };
  }

  if (parsed.slug && parsed.slug !== share.slug) {
    const taken = await db.share.findUnique({ where: { slug: parsed.slug } });
    if (taken) return { error: "That slug is already in use" };
  }

  let passwordHash = share.passwordHash;
  if (parsed.clearPassword) passwordHash = null;
  if (parsed.password) passwordHash = await bcrypt.hash(parsed.password, 10);

  await db.share.update({
    where: { id: share.id },
    data: {
      title: parsed.title === undefined ? undefined : parsed.title || null,
      clientName:
        parsed.clientName === undefined ? undefined : parsed.clientName || null,
      message: parsed.message === undefined ? undefined : parsed.message || null,
      slug: parsed.slug,
      passwordHash,
      allowDownload: parsed.allowDownload,
      allowComments: parsed.allowComments,
      allowVoting: parsed.allowVoting,
      allowFavorites: parsed.allowFavorites,
      showFilenames: parsed.showFilenames,
      requireGuestInfo: parsed.requireGuestInfo,
      notifyOnActivity: parsed.notifyOnActivity,
      isActive: parsed.isActive,
      expiresAt:
        parsed.expiresAt === undefined
          ? undefined
          : parsed.expiresAt
            ? new Date(parsed.expiresAt)
            : null,
    },
  });

  revalidatePath(`/dashboard/shares/${share.id}`);
  revalidatePath("/dashboard/shares");
  await revalidateShareGalleries(share.galleryId);
  return { success: true };
}

export async function deleteShare(shareId: string) {
  const user = await requireUser();
  const share = await db.share.findFirst({
    where: { id: shareId, userId: user.id },
  });
  if (!share) return { error: "Share not found" };

  await db.share.delete({ where: { id: shareId } });
  await revalidateShareGalleries(share.galleryId);
  revalidatePath("/dashboard/shares");
  redirect("/dashboard/shares");
}

export async function toggleShareActive(shareId: string, isActive: boolean) {
  const user = await requireUser();
  const share = await db.share.findFirst({
    where: { id: shareId, userId: user.id },
  });
  if (!share) return { error: "Share not found" };

  await db.share.update({
    where: { id: shareId },
    data: { isActive },
  });

  revalidatePath(`/dashboard/shares/${shareId}`);
  revalidatePath("/dashboard/shares");
  await revalidateShareGalleries(share.galleryId);
  return { success: true };
}
