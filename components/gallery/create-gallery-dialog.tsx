"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Layers } from "lucide-react";
import { toast } from "sonner";
import { createGallery } from "@/app/(dashboard)/actions/galleries";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function CreateGalleryDialog({
  parentId,
  label = "Create gallery",
  variant = "button",
}: {
  parentId?: string;
  label?: string;
  variant?: "button" | "nav";
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await createGallery({ name, parentId });
    setLoading(false);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Gallery created");
    setOpen(false);
    setName("");
    if (result.gallery) {
      router.push(`/dashboard/galleries/${result.gallery.id}`);
      router.refresh();
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {variant === "nav" ? (
          <button
            type="button"
            className={cn(
              "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm",
              "text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
            )}
          >
            <Layers className="h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{label}</span>
          </button>
        ) : (
          <Button size="sm">{label}</Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle>
              {parentId ? "Create sub-gallery" : "Create gallery"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="gallery-name">Name</Label>
            <Input
              id="gallery-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Wedding — Smith 2026"
              className="mt-2"
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={!name.trim() || loading}>
              {loading ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
