"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  getBrandLogoUploadUrl,
  updateBranding,
} from "@/app/(dashboard)/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function BrandingForm({
  initialColor,
  initialLogo,
  ownerName,
}: {
  initialColor: string;
  initialLogo?: string | null;
  ownerName?: string | null;
}) {
  const [brandColor, setBrandColor] = useState(initialColor || "#fafafa");
  const [brandLogo, setBrandLogo] = useState(initialLogo || "");
  const [saving, setSaving] = useState(false);

  async function onSave() {
    setSaving(true);
    await updateBranding({
      brandColor,
      brandLogo: brandLogo || null,
    });
    setSaving(false);
    toast.success("Branding saved");
  }

  async function onLogoChange(file: File | null) {
    if (!file) return;
    const signed = await getBrandLogoUploadUrl(file.name, file.type);
    if (signed.error || !signed.url || !signed.key) {
      toast.error(signed.error || "Upload unavailable");
      return;
    }
    const put = await fetch(signed.url, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!put.ok) {
      toast.error("Logo upload failed");
      return;
    }
    setBrandLogo(signed.key);
    toast.success("Logo uploaded — save to apply");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <div>
          <Label htmlFor="color">Brand color</Label>
          <div className="mt-2 flex gap-2">
            <Input
              id="color"
              type="color"
              value={brandColor}
              onChange={(e) => setBrandColor(e.target.value)}
              className="h-10 w-16 p-1"
            />
            <Input
              value={brandColor}
              onChange={(e) => setBrandColor(e.target.value)}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="logo">Logo</Label>
          <Input
            id="logo"
            type="file"
            accept="image/*"
            className="mt-2"
            onChange={(e) => onLogoChange(e.target.files?.[0] ?? null)}
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Current key: {brandLogo || "none"}
          </p>
        </div>
        <Button onClick={onSave} disabled={saving}>
          {saving ? "Saving…" : "Save branding"}
        </Button>
      </div>

      <div
        className="rounded-xl border border-border/60 p-6"
        style={{ borderColor: `${brandColor}55` }}
      >
        <p className="text-xs text-muted-foreground">Share page preview</p>
        <div className="mt-4 flex items-center gap-3">
          <span className="font-serif text-2xl" style={{ color: brandColor }}>
            {ownerName || "Your Studio"}
          </span>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[4/5] rounded-md"
              style={{
                background: `linear-gradient(${120 + i * 20}deg, ${brandColor}33, #18181b)`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
