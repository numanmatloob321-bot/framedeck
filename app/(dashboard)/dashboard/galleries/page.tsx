import type { Metadata } from "next";
import Link from "next/link";
import { FolderOpen } from "lucide-react";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { resolveMediaUrl } from "@/lib/media";
import { CreateGalleryDialog } from "@/components/gallery/create-gallery-dialog";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Galleries",
};

export default async function GalleriesPage() {
  const user = await requireUser();

  const galleries = await db.gallery.findMany({
    where: { userId: user.id, parentId: null },
    orderBy: { createdAt: "desc" },
    include: {
      assets: {
        orderBy: { createdAt: "asc" },
        take: 1,
      },
      _count: { select: { assets: true, children: true } },
    },
  });

  const withCovers = await Promise.all(
    galleries.map(async (gallery) => {
      const coverId = gallery.coverAssetId;
      const cover =
        (coverId
          ? await db.asset.findFirst({
              where: { id: coverId, galleryId: gallery.id },
            })
          : gallery.assets[0]) ?? null;
      const coverUrl = cover
        ? await resolveMediaUrl(cover.thumbMedium || cover.thumbSmall || cover.r2Key)
        : null;
      return { ...gallery, coverUrl };
    })
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl tracking-tight">Galleries</h1>
          <p className="mt-1 text-muted-foreground">
            Organize shoots into nested folders for clients.
          </p>
        </div>
        <CreateGalleryDialog />
      </div>

      {withCovers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/60 py-24 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
            <FolderOpen className="h-5 w-5 text-muted-foreground" />
          </div>
          <h2 className="font-serif text-2xl tracking-tight">No galleries yet</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Create your first gallery, upload a shoot, and share a branded link.
          </p>
          <div className="mt-6">
            <CreateGalleryDialog />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {withCovers.map((gallery) => (
            <Link
              key={gallery.id}
              href={`/dashboard/galleries/${gallery.id}`}
              className="group overflow-hidden rounded-xl border border-border/60 bg-card/40 transition hover:border-foreground/20"
            >
              <div className="aspect-[4/3] bg-secondary/40">
                {gallery.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={gallery.coverUrl}
                    alt=""
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    Empty gallery
                  </div>
                )}
              </div>
              <div className="p-4">
                <h2 className="font-medium tracking-tight">{gallery.name}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {gallery._count.assets} assets · {gallery._count.children}{" "}
                  sub-galleries · {formatDate(gallery.createdAt)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
