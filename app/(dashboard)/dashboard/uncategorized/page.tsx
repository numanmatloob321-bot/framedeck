import type { Metadata } from "next";
import Link from "next/link";
import { FolderMinus } from "lucide-react";
import { requireUser } from "@/lib/session";
import { CreateGalleryDialog } from "@/components/gallery/create-gallery-dialog";

export const metadata: Metadata = {
  title: "Uncategorized",
};

export default async function UncategorizedPage() {
  await requireUser();

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center py-24 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
        <FolderMinus className="h-5 w-5 text-muted-foreground" />
      </div>
      <h1 className="font-serif text-3xl tracking-tight">Uncategorized</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Assets always live inside a gallery in FrameDeck. Move files between
        galleries from a gallery page, or start a new collection.
      </p>
      <div className="mt-6 flex gap-2">
        <CreateGalleryDialog label="Create a Collection" />
        <Link
          href="/dashboard/galleries"
          className="inline-flex h-9 items-center rounded-md border border-input px-3 text-sm"
        >
          All Galleries
        </Link>
      </div>
    </div>
  );
}
