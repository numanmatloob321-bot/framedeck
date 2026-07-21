import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Tags",
};

export default async function TagsPage() {
  const user = await requireUser();
  const assets = await db.asset.findMany({
    where: { gallery: { userId: user.id } },
    select: { tags: true, galleryId: true },
  });

  const tagMap = new Map<string, number>();
  for (const asset of assets) {
    for (const tag of asset.tags) {
      tagMap.set(tag, (tagMap.get(tag) ?? 0) + 1);
    }
  }

  const tags = Array.from(tagMap.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Tags</h1>
        <p className="mt-1 text-muted-foreground">
          Tags applied across your library.
        </p>
      </div>

      {tags.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/60 py-20 text-center">
          <Bookmark className="mb-3 h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No tags yet. Select assets in a gallery and tag them.
          </p>
          <Link
            href="/dashboard/galleries"
            className="mt-4 text-sm underline underline-offset-4"
          >
            Open galleries
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {tags.map(([tag, count]) => (
            <Badge key={tag} variant="secondary" className="px-3 py-1.5 text-sm">
              {tag}
              <span className="ml-2 text-muted-foreground">{count}</span>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
