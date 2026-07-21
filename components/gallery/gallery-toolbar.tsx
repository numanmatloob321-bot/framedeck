"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { deleteAssets, moveAssets, tagAssets } from "@/app/(dashboard)/actions/assets";
import { deleteGallery, renameGallery, setGalleryCover } from "@/app/(dashboard)/actions/galleries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function GalleryToolbar({
  galleryId,
  galleryName,
  selected,
  galleries,
}: {
  galleryId: string;
  galleryName: string;
  selected: string[];
  galleries: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [renameOpen, setRenameOpen] = useState(false);
  const [name, setName] = useState(galleryName);
  const [tag, setTag] = useState("");
  const [moveTo, setMoveTo] = useState("");

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" onClick={() => setRenameOpen(true)}>
        Rename
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={selected.length !== 1}
        onClick={async () => {
          const result = await setGalleryCover(galleryId, selected[0]);
          if (result.error) toast.error(result.error);
          else {
            toast.success("Cover updated");
            router.refresh();
          }
        }}
      >
        Set cover
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={selected.length === 0 || !tag.trim()}
        onClick={async () => {
          const result = await tagAssets(selected, [tag]);
          if (result.error) toast.error(result.error);
          else {
            toast.success("Tags added");
            setTag("");
            router.refresh();
          }
        }}
      >
        Tag selected
      </Button>
      <Input
        value={tag}
        onChange={(e) => setTag(e.target.value)}
        placeholder="Tag"
        className="h-8 w-28"
      />
      <select
        className="h-8 rounded-md border border-input bg-background px-2 text-sm"
        value={moveTo}
        onChange={(e) => setMoveTo(e.target.value)}
      >
        <option value="">Move to…</option>
        {galleries
          .filter((g) => g.id !== galleryId)
          .map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
      </select>
      <Button
        size="sm"
        variant="outline"
        disabled={!moveTo || selected.length === 0}
        onClick={async () => {
          const result = await moveAssets(selected, moveTo);
          if (result.error) toast.error(result.error);
          else {
            toast.success("Moved");
            router.refresh();
          }
        }}
      >
        Move
      </Button>
      <Button
        size="sm"
        variant="destructive"
        disabled={selected.length === 0}
        onClick={async () => {
          const result = await deleteAssets(selected);
          if (result.error) toast.error(result.error);
          else {
            toast.success("Deleted");
            router.refresh();
          }
        }}
      >
        Delete selected
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="text-destructive"
        onClick={async () => {
          if (!confirm("Delete this gallery and all assets?")) return;
          const result = await deleteGallery(galleryId);
          if (result.error) toast.error(result.error);
          else {
            toast.success("Gallery deleted");
            router.push("/dashboard/galleries");
          }
        }}
      >
        Delete gallery
      </Button>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename gallery</DialogTitle>
          </DialogHeader>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
          <DialogFooter>
            <Button
              onClick={async () => {
                const result = await renameGallery(galleryId, name);
                if (result.error) toast.error(result.error);
                else {
                  toast.success("Renamed");
                  setRenameOpen(false);
                  router.refresh();
                }
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
