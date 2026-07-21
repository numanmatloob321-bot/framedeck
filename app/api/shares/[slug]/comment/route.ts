import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getClientIp, rateLimitByIp } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  assetId: z.string().min(1),
  body: z.string().min(1).max(2000),
  guestName: z.string().min(1).max(80),
  guestEmail: z.string().email(),
  x: z.number().min(0).max(1).optional(),
  y: z.number().min(0).max(1).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const ip = getClientIp(request);
  const limited = await rateLimitByIp(`comment:${ip}`, 10);
  if (!limited.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const share = await db.share.findUnique({
    where: { slug: params.slug },
    include: { gallery: true },
  });

  if (!share || !share.allowComments) {
    return NextResponse.json({ error: "Comments disabled" }, { status: 403 });
  }

  if (share.expiresAt && share.expiresAt < new Date()) {
    return NextResponse.json({ error: "Share expired" }, { status: 410 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const asset = await db.asset.findFirst({
    where: { id: parsed.data.assetId, galleryId: share.galleryId },
  });
  if (!asset) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const comment = await db.comment.create({
    data: {
      shareId: share.id,
      assetId: asset.id,
      body: parsed.data.body,
      guestName: parsed.data.guestName,
      guestEmail: parsed.data.guestEmail,
      x: parsed.data.x,
      y: parsed.data.y,
    },
  });

  await logActivity({
    userId: share.userId,
    type: "SHARE_COMMENT",
    message: `Client commented on ${asset.filename}`,
    meta: {
      shareSlug: share.slug,
      galleryName: share.gallery.name,
      assetId: asset.id,
    },
  });

  return NextResponse.json({ comment });
}
