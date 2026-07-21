"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { PLAN_LIMITS } from "@/lib/plans";
import {
  buildAssetKey,
  getUploadPresignedUrl,
  isR2Configured,
} from "@/lib/r2";
import { nanoid } from "nanoid";

const brandingSchema = z.object({
  brandColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  brandLogo: z.string().optional().nullable(),
});

export async function updateBranding(input: z.infer<typeof brandingSchema>) {
  const user = await requireUser();
  const parsed = brandingSchema.parse(input);

  if (!PLAN_LIMITS[user.planTier].branding && user.planTier === "FREE") {
    // Allow saving for preview, but share pages only show brand on Pro+.
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      brandColor: parsed.brandColor,
      brandLogo: parsed.brandLogo ?? user.brandLogo,
    },
  });

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/settings/branding");
  return { success: true };
}

export async function getBrandLogoUploadUrl(filename: string, mimeType: string) {
  const user = await requireUser();
  if (!isR2Configured()) {
    return { error: "Storage is not configured" };
  }

  const key = buildAssetKey(user.id, `brand-${nanoid(8)}`, filename);
  const url = await getUploadPresignedUrl(key, mimeType);
  return { url, key };
}
