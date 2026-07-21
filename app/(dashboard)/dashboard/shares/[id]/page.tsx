import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { PLAN_LIMITS } from "@/lib/plans";
import { resolveMediaUrl } from "@/lib/media";
import { SharePortal } from "@/components/share/share-portal";

export const metadata: Metadata = {
  title: "Share portal",
};

export default async function SharePortalPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireUser();
  const share = await db.share.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      gallery: { select: { id: true, name: true } },
      votes: {
        orderBy: { createdAt: "desc" },
        include: {
          asset: {
            select: {
              id: true,
              filename: true,
              thumbSmall: true,
              thumbMedium: true,
            },
          },
        },
        take: 100,
      },
      comments: {
        orderBy: { createdAt: "desc" },
        include: {
          asset: { select: { id: true, filename: true } },
        },
        take: 100,
      },
    },
  });

  if (!share) notFound();

  const limits = PLAN_LIMITS[user.planTier];
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const votes = await Promise.all(
    share.votes.map(async (vote) => ({
      id: vote.id,
      status: vote.status,
      guestName: vote.guestName,
      guestEmail: vote.guestEmail,
      createdAt: vote.createdAt.toISOString(),
      asset: {
        id: vote.asset.id,
        filename: vote.asset.filename,
        thumbUrl: await resolveMediaUrl(
          vote.asset.thumbMedium || vote.asset.thumbSmall
        ),
      },
    }))
  );

  const comments = share.comments.map((comment) => ({
    id: comment.id,
    body: comment.body,
    guestName: comment.guestName,
    guestEmail: comment.guestEmail,
    createdAt: comment.createdAt.toISOString(),
    asset: {
      id: comment.asset.id,
      filename: comment.asset.filename,
    },
  }));

  const stats = {
    approved: share.votes.filter((v) => v.status === "APPROVED").length,
    rejected: share.votes.filter((v) => v.status === "REJECTED").length,
    favorite: share.votes.filter((v) => v.status === "FAVORITE").length,
    comments: share.comments.length,
  };

  return (
    <SharePortal
      share={{
        id: share.id,
        slug: share.slug,
        title: share.title,
        clientName: share.clientName,
        message: share.message,
        allowDownload: share.allowDownload,
        allowComments: share.allowComments,
        allowVoting: share.allowVoting,
        allowFavorites: share.allowFavorites,
        showFilenames: share.showFilenames,
        requireGuestInfo: share.requireGuestInfo,
        notifyOnActivity: share.notifyOnActivity,
        isActive: share.isActive,
        hasPassword: Boolean(share.passwordHash),
        expiresAt: share.expiresAt?.toISOString() ?? null,
        viewCount: share.viewCount,
        galleryId: share.gallery.id,
        galleryName: share.gallery.name,
      }}
      shareUrl={`${appUrl}/s/${share.slug}`}
      canPassword={limits.passwordProtection}
      canExpiry={limits.shareExpiry}
      votes={votes}
      comments={comments}
      stats={stats}
    />
  );
}
