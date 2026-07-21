import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { resolveMediaUrl } from "@/lib/media";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "All media",
};

export default async function AllMediaPage() {
  const user = await requireUser();
  const assets = await db.asset.findMany({
    where: { gallery: { userId: user.id } },
    orderBy: { createdAt: "desc" },
    include: { gallery: { select: { id: true, name: true } } },
    take: 200,
  });

  const items = await Promise.all(
    assets.map(async (asset) => ({
      ...asset,
      thumbUrl: await resolveMediaUrl(asset.thumbMedium || asset.thumbSmall),
    }))
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">All</h1>
        <p className="mt-1 text-muted-foreground">
          Every asset across your galleries ({items.length}).
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border/60 px-6 py-16 text-center text-sm text-muted-foreground">
          No media yet.{" "}
          <Link href="/dashboard/galleries" className="underline">
            Create a gallery
          </Link>{" "}
          and upload.
        </div>
      ) : (
        <div className="columns-2 gap-3 md:columns-3 xl:columns-4">
          {items.map((asset) => (
            <Link
              key={asset.id}
              href={`/dashboard/galleries/${asset.galleryId}`}
              className="mb-3 block break-inside-avoid overflow-hidden rounded-lg border border-border/50"
            >
              {asset.thumbUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={asset.thumbUrl} alt={asset.filename} className="w-full" />
              ) : (
                <div className="flex aspect-[4/5] items-center justify-center bg-secondary/40 p-3 text-center text-xs text-muted-foreground">
                  {asset.filename}
                </div>
              )}
              <div className="space-y-1 p-2">
                <p className="truncate text-xs font-medium">{asset.filename}</p>
                <Badge variant="secondary" className="text-[10px]">
                  {asset.gallery.name}
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
