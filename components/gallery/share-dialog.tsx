"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createShare } from "@/app/(dashboard)/actions/shares";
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
import { Switch } from "@/components/ui/switch";

export function ShareDialog({
  galleryId,
  canPassword,
  canExpiry,
}: {
  galleryId: string;
  canPassword: boolean;
  canExpiry: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [allowDownload, setAllowDownload] = useState(true);
  const [allowComments, setAllowComments] = useState(true);
  const [allowVoting, setAllowVoting] = useState(true);
  const [allowFavorites, setAllowFavorites] = useState(true);
  const [showFilenames, setShowFilenames] = useState(true);
  const [requireGuestInfo, setRequireGuestInfo] = useState(false);
  const [notifyOnActivity, setNotifyOnActivity] = useState(true);
  const [expiresAt, setExpiresAt] = useState("");
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        const result = await createShare({
          galleryId,
          slug: slug || undefined,
          title: title || undefined,
          clientName: clientName || undefined,
          message: message || undefined,
          password: password || undefined,
          allowDownload,
          allowComments,
          allowVoting,
          allowFavorites,
          showFilenames,
          requireGuestInfo,
          notifyOnActivity,
          expiresAt: expiresAt || null,
        });
        // redirect() throws; if we get a result it's an error
        if (result?.error) toast.error(result.error);
      } catch {
        // Next.js redirect
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <form onSubmit={onSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Create share link</DialogTitle>
          </DialogHeader>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="client">Client name</Label>
              <Input
                id="client"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Smith Family"
                className="mt-2"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="title">Share title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Wedding Preview"
                className="mt-2"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="message">Message to client</Label>
              <Input
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Please favorite your top 20…"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="slug">Custom slug</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="wedding-smith-2026"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="password">
                Password {canPassword ? "" : "(Pro+)"}
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                disabled={!canPassword}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2"
              />
            </div>
            {canExpiry ? (
              <div className="sm:col-span-2">
                <Label htmlFor="expires">Expires</Label>
                <Input
                  id="expires"
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  className="mt-2"
                />
              </div>
            ) : null}
          </div>

          <div className="space-y-3 rounded-lg border border-border/60 p-3">
            {(
              [
                ["Allow download", allowDownload, setAllowDownload],
                ["Allow comments", allowComments, setAllowComments],
                ["Allow approve/reject", allowVoting, setAllowVoting],
                ["Allow favorites", allowFavorites, setAllowFavorites],
                ["Show filenames", showFilenames, setShowFilenames],
                ["Require guest name & email", requireGuestInfo, setRequireGuestInfo],
                ["Notify me on activity", notifyOnActivity, setNotifyOnActivity],
              ] as const
            ).map(([label, value, setter]) => (
              <div key={label} className="flex items-center justify-between gap-3">
                <Label>{label}</Label>
                <Switch checked={value} onCheckedChange={setter} />
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating…" : "Create & open portal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
