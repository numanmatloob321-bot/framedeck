import { db } from "@/lib/db";
import { activityDigestHtml, sendEmail, shareExpiringEmailHtml } from "@/lib/email";
import { addHours, isBefore } from "date-fns";

export async function processActivityDigest() {
  const since = addHours(new Date(), -5 / 60); // last ~5 minutes batch window lookback handled by job cadence

  const events = await db.activityEvent.findMany({
    where: {
      type: { in: ["SHARE_VOTE", "SHARE_COMMENT"] },
      createdAt: { gte: since },
    },
    include: {
      user: true,
    },
  });

  const byOwner = new Map<
    string,
    { email: string; name: string; count: number; galleryName: string; shareUrl: string }
  >();

  for (const event of events) {
    if (!event.userId || !event.user?.email) continue;
    const meta = (event.meta ?? {}) as {
      galleryName?: string;
      shareSlug?: string;
    };
    const current = byOwner.get(event.userId) ?? {
      email: event.user.email,
      name: event.user.name ?? "there",
      count: 0,
      galleryName: meta.galleryName ?? "your gallery",
      shareUrl: `${process.env.NEXT_PUBLIC_APP_URL}/s/${meta.shareSlug ?? ""}`,
    };
    current.count += 1;
    byOwner.set(event.userId, current);
  }

  for (const [, digest] of Array.from(byOwner.entries())) {
    await sendEmail({
      to: digest.email,
      subject: `Client acted on ${digest.count} items in ${digest.galleryName}`,
      html: activityDigestHtml({
        ownerName: digest.name,
        galleryName: digest.galleryName,
        count: digest.count,
        shareUrl: digest.shareUrl,
      }),
    });
  }
}

export async function processExpiringShares() {
  const inThreeDays = addHours(new Date(), 72);
  const shares = await db.share.findMany({
    where: {
      expiresAt: {
        gte: new Date(),
        lte: inThreeDays,
      },
    },
    include: {
      user: true,
      gallery: true,
    },
  });

  for (const share of shares) {
    if (!share.expiresAt || !share.user.email) continue;
    if (isBefore(share.expiresAt, new Date())) continue;

    await sendEmail({
      to: share.user.email,
      subject: `Share expiring soon — ${share.gallery.name}`,
      html: shareExpiringEmailHtml({
        ownerName: share.user.name ?? "there",
        galleryName: share.gallery.name,
        expiresAt: share.expiresAt.toLocaleDateString("en-US"),
        shareUrl: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/galleries/${share.galleryId}`,
      }),
    });
  }
}
