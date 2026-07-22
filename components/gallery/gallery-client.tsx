"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AssetGrid, type GridAsset } from "@/components/gallery/asset-grid";
import { GalleryToolbar } from "@/components/gallery/gallery-toolbar";
import { Uploader } from "@/components/gallery/Uploader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function GalleryClient({
  galleryId,
  galleryName,
  assets,
  storageUsed,
  storageLimit,
  galleries,
}: {
  galleryId: string;
  galleryName: string;
  assets: GridAsset[];
  storageUsed: number;
  storageLimit: number;
  galleries: { id: string; name: string }[];
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [tab, setTab] = useState("assets");
  const router = useRouter();

  return (
    <div className="space-y-6">
      <GalleryToolbar
        galleryId={galleryId}
        galleryName={galleryName}
        selected={selected}
        galleries={galleries}
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="assets">Assets</TabsTrigger>
          <TabsTrigger value="upload">Upload</TabsTrigger>
        </TabsList>
        <TabsContent value="assets" className="mt-4">
          <AssetGrid
            assets={assets}
            selected={selected}
            onSelectedChange={setSelected}
            onUploadClick={() => setTab("upload")}
          />
        </TabsContent>
        <TabsContent value="upload" className="mt-4">
          <Uploader
            galleryId={galleryId}
            storageUsed={storageUsed}
            storageLimit={storageLimit}
            onComplete={() => router.refresh()}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
