"use client";

import { useMemo, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type GridAsset = {
  id: string;
  filename: string;
  status: string;
  width?: number | null;
  height?: number | null;
  thumbUrl?: string | null;
  previewUrl?: string | null;
  tags: string[];
};

export function AssetGrid({
  assets,
  selected,
  onSelectedChange,
  onUploadClick,
}: {
  assets: GridAsset[];
  selected: string[];
  onSelectedChange: (ids: string[]) => void;
  onUploadClick?: () => void;
}) {
  const [index, setIndex] = useState(-1);

  const slides = useMemo(
    () =>
      assets.map((asset) => ({
        src: asset.previewUrl || asset.thumbUrl || "",
        title: asset.filename,
      })),
    [assets]
  );

  function toggle(id: string) {
    if (selected.includes(id)) {
      onSelectedChange(selected.filter((x) => x !== id));
    } else {
      onSelectedChange([...selected, id]);
    }
  }

  if (assets.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border/60 px-6 py-16 text-center">
        <p className="text-sm text-muted-foreground">
          No assets yet. Upload photos or video to get started.
        </p>
        {onUploadClick ? (
          <Button className="mt-4" onClick={onUploadClick}>
            Upload files
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <div className="columns-2 gap-3 md:columns-3 xl:columns-4">
        {assets.map((asset, i) => (
          <button
            key={asset.id}
            type="button"
            className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-lg border border-border/50 bg-secondary/20 text-left"
            onClick={() => setIndex(i)}
          >
            <div
              className="absolute left-2 top-2 z-10 opacity-0 transition group-hover:opacity-100"
              onClick={(e) => e.stopPropagation()}
            >
              <Checkbox
                checked={selected.includes(asset.id)}
                onCheckedChange={() => toggle(asset.id)}
              />
            </div>
            {asset.thumbUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={asset.thumbUrl}
                alt={asset.filename}
                className="w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/5] items-center justify-center bg-secondary/40 p-4 text-center text-xs text-muted-foreground">
                {asset.status === "PROCESSING" ? "Processing…" : asset.filename}
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 transition group-hover:opacity-100">
              <p className="truncate text-xs text-white">{asset.filename}</p>
              {asset.tags.length ? (
                <div className="mt-1 flex flex-wrap gap-1">
                  {asset.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[10px]">
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
            <span
              className={cn(
                "absolute right-2 top-2 rounded px-1.5 py-0.5 text-[10px]",
                asset.status === "READY" && "bg-emerald-500/20 text-emerald-200",
                asset.status === "PROCESSING" && "bg-amber-500/20 text-amber-100",
                asset.status === "FAILED" && "bg-red-500/20 text-red-200"
              )}
            >
              {asset.status}
            </span>
          </button>
        ))}
      </div>

      <Lightbox
        open={index >= 0}
        index={index}
        close={() => setIndex(-1)}
        slides={slides}
      />
    </>
  );
}
