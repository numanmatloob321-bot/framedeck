import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { resolveMediaUrl } from "@/lib/media";
import { PLAN_LIMITS } from "@/lib/plans";
import { CreateGalleryDialog } from "@/components/gallery/create-gallery-dialog";
import { ShareDialog } from "@/components/gallery/share-dialog";
import { GalleryClient } from "@/components/gallery/gallery-client";

export const metadata: Metadata = {
  title: "Gallery",
};

async function getBreadcrumbs(galleryId: string, userId: string) {
  const crumbs: { id: string; name: string }[] = [];
  let current = await db.gallery.findFirst({
    where: { id: galleryId, userId },
  });
  while (current) {
    crumbs.unshift({ id: current.id, name: current.name });
    if (!current.parentId) break;
    current = await db.gallery.findFirst({
      where: { id: current.parentId, userId },
    });
  }
  return crumbs;
}

export default async function GalleryDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await requireUser();
  const gallery = await db.gallery.findFirst({
    where: { id: params.id, userId: user.id },
    include: {
      children: {
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { assets: true } } },
      },
      assets: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!gallery) notFound();

  const crumbs = await getBreadcrumbs(gallery.id, user.id);
  const folderShares = await db.share.findMany({
    where: {
      userId: user.id,
      galleryId: {
        in: [gallery.id, ...gallery.children.map((child) => child.id)],
      },
    },
    orderBy: { createdAt: "desc" },
    include: { gallery: { select: { id: true, name: true } } },
  });
  const allGalleries = await db.gallery.findMany({
    where: { userId: user.id },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const assets = await Promise.all(
    gallery.assets.map(async (asset) => ({
      id: asset.id,
      filename: asset.filename,
      status: asset.status,
      width: asset.width,
      height: asset.height,
      tags: asset.tags,
      thumbUrl: await resolveMediaUrl(asset.thumbMedium || asset.thumbSmall),
      previewUrl: await resolveMediaUrl(
        asset.thumbLarge || asset.thumbMedium || asset.r2Key
      ),
    }))
  );

  const limits = PLAN_LIMITS[user.planTier];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="space-y-3">
        <nav className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          <Link href="/dashboard/galleries" className="hover:text-foreground">
            Galleries
          </Link>
          {crumbs.map((crumb) => (
            <span key={crumb.id} className="flex items-center gap-1">
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/dashboard/galleries/${crumb.id}`}
                className="hover:text-foreground"
              >
                {crumb.name}
              </Link>
            </span>
          ))}
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl tracking-tight">{gallery.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {gallery.assets.length} assets · {gallery.children.length}{" "}
              sub-galleries · {folderShares.length} shares
            </p>
          </div>
          <div className="flex gap-2">
            <CreateGalleryDialog parentId={gallery.id} label="Sub-gallery" />
            <ShareDialog
              galleryId={gallery.id}
              canPassword={limits.passwordProtection}
              canExpiry={limits.shareExpiry}
              clients={gallery.children.map((child) => ({
                id: child.id,
                name: child.name,
              }))}
            />
          </div>
        </div>
      </div>

      {gallery.children.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            Sub-galleries
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.children.map((child) => (
              <Link
                key={child.id}
                href={`/dashboard/galleries/${child.id}`}
                className="rounded-xl border border-border/60 px-4 py-3 transition hover:border-foreground/20"
              >
                <p className="font-medium">{child.name}</p>
                <p className="text-xs text-muted-foreground">
                  {child._count.assets} assets
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {folderShares.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            Share links
          </h2>
          <div className="space-y-2">
            {folderShares.map((share) => (
              <div
                key={share.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 px-4 py-3"
              >
                <div>
                  <p className="font-medium">
                    {share.clientName || share.gallery.name}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    /s/{share.slug}
                  </p>
                </div>
                <Link
                  href={`/dashboard/shares/${share.id}`}
                  className="text-sm underline-offset-4 hover:underline"
                >
                  Portal
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <GalleryClient
        galleryId={gallery.id}
        galleryName={gallery.name}
        assets={assets}
        storageUsed={Number(user.storageUsed)}
        storageLimit={Number(user.storageLimit)}
        galleries={allGalleries}
      />
    </div>
  );
}
