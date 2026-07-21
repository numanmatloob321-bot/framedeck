import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { resolveMediaUrl } from "@/lib/media";
import { PLAN_LIMITS } from "@/lib/plans";
import { PasswordGate } from "@/components/share/password-gate";
import { ShareViewer } from "@/components/share/share-viewer";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const share = await db.share.findUnique({
    where: { slug: params.slug },
    include: { gallery: true, user: true },
  });
  if (!share || !share.isActive) return { title: "Share not found" };
  return {
    title: `${share.title || share.gallery.name} · ${share.user.name ?? "FrameDeck"}`,
    description: share.message || "Client gallery preview and approval",
    openGraph: {
      title: share.title || share.gallery.name,
      description: share.message || "Review and approve photos",
    },
  };
}

export default async function PublicSharePage({
  params,
}: {
  params: { slug: string };
}) {
  const share = await db.share.findUnique({
    where: { slug: params.slug },
    include: {
      gallery: {
        include: {
          assets: {
            where: { status: "READY" },
            orderBy: { createdAt: "asc" },
          },
        },
      },
      user: true,
      votes: true,
    },
  });

  if (!share || !share.isActive) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        This share link is unavailable.
      </div>
    );
  }

  if (share.expiresAt && share.expiresAt < new Date()) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        This share link has expired.
      </div>
    );
  }

  if (share.passwordHash) {
    const unlocked = cookies().get(`share_auth_${share.id}`)?.value === "1";
    if (!unlocked) {
      return <PasswordGate slug={share.slug} />;
    }
  }

  await db.share.update({
    where: { id: share.id },
    data: { viewCount: { increment: 1 } },
  });

  const showBrand = PLAN_LIMITS[share.user.planTier].branding;
  const brandColor = showBrand
    ? share.user.brandColor || "#fafafa"
    : "#fafafa";
  const brandLogo = showBrand
    ? await resolveMediaUrl(share.user.brandLogo)
    : null;

  const assets = await Promise.all(
    share.gallery.assets.map(async (asset) => ({
      id: asset.id,
      filename: asset.filename,
      thumbUrl: await resolveMediaUrl(asset.thumbMedium || asset.thumbSmall),
      previewUrl: await resolveMediaUrl(
        asset.thumbLarge || asset.thumbMedium || asset.r2Key
      ),
    }))
  );

  const initialVotes: Record<string, string> = {};
  for (const vote of share.votes) {
    initialVotes[vote.assetId] = vote.status;
  }

  return (
    <ShareViewer
      slug={share.slug}
      brandColor={brandColor}
      brandLogo={brandLogo}
      ownerName={share.user.name}
      galleryName={share.title || share.gallery.name}
      message={share.message}
      clientName={share.clientName}
      allowDownload={share.allowDownload}
      allowComments={share.allowComments}
      allowVoting={share.allowVoting}
      allowFavorites={share.allowFavorites}
      showFilenames={share.showFilenames}
      requireGuestInfo={share.requireGuestInfo}
      assets={assets}
      initialVotes={initialVotes}
    />
  );
}
