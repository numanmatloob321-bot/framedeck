"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, Settings2 } from "lucide-react";
import { toast } from "sonner";
import {
  createShare,
  type CreatedShare,
} from "@/app/(dashboard)/actions/shares";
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
  clients = [],
}: {
  galleryId: string;
  canPassword: boolean;
  canExpiry: boolean;
  clients?: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [slug, setSlug] = useState("");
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
  const [createdShares, setCreatedShares] = useState<CreatedShare[] | null>(
    null
  );
  const [copiedSlug, setCopiedSlug] = useState("");

  const perClient = clients.length > 0;
  const submitLabel =
    clients.length > 1
      ? `Create ${clients.length} share links`
      : "Create share link";

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setCreatedShares(null);
      setCopiedSlug("");
    }
  }

  function shareUrl(shareSlug: string) {
    if (typeof window === "undefined") return `/s/${shareSlug}`;
    return `${window.location.origin}/s/${shareSlug}`;
  }

  async function copyLink(shareSlug: string) {
    await navigator.clipboard.writeText(shareUrl(shareSlug));
    setCopiedSlug(shareSlug);
    toast.success("Link copied");
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        const result = await createShare({
          galleryId,
          slug: perClient ? undefined : slug || undefined,
          clientName: perClient ? undefined : clientName || undefined,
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
        if (!result || "error" in result) {
          toast.error(result?.error ?? "Unable to create share links");
          return;
        }
        setCreatedShares(result.shares);
        toast.success(
          result.shares.length === 1
            ? "Share link created"
            : `Created ${result.shares.length} unique share links`
        );
        router.refresh();
      } catch {
        toast.error("Unable to create share links");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {createdShares ? (
          <div className="space-y-4">
            <DialogHeader>
              <DialogTitle>
                {createdShares.length === 1
                  ? "Share link created"
                  : `${createdShares.length} unique share links created`}
              </DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              {createdShares.length === 1
                ? "Send this link to your client. They do not need an account."
                : "Each client in this folder has a separate unique link."}
            </p>
            <div className="space-y-2">
              {createdShares.map((share) => (
                <div
                  key={share.id}
                  className="rounded-lg border border-border/60 p-3"
                >
                  <p className="font-medium">
                    {share.clientName || share.galleryName}
                  </p>
                  <p className="mt-1 truncate font-mono text-xs text-muted-foreground">
                    {shareUrl(share.slug)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => copyLink(share.slug)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copiedSlug === share.slug ? "Copied" : "Copy"}
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={shareUrl(share.slug)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/dashboard/shares/${share.id}`}>
                        <Settings2 className="h-3.5 w-3.5" />
                        Portal
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => handleOpenChange(false)}>
                Done
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Share with client</DialogTitle>
            </DialogHeader>

            {perClient ? (
              <div className="rounded-lg border border-border/60 p-3">
                <p className="text-sm text-muted-foreground">
                  Creating a share link will generate a unique link for every
                  client in this folder ({clients.length}).
                </p>
                <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto text-sm">
                  {clients.map((client) => (
                    <li key={client.id}>{client.name}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2">
              {!perClient ? (
                <>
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
                </>
              ) : (
                <div className="sm:col-span-2">
                  <Label htmlFor="message">Message to clients</Label>
                  <Input
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Please favorite your top 20…"
                    className="mt-2"
                  />
                </div>
              )}
              <div>
                <Label htmlFor="password">
                  Password {canPassword ? "(optional)" : "(Pro+)"}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  disabled={!canPassword}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave blank for open link"
                  className="mt-2"
                />
              </div>
              {canExpiry ? (
                <div>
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
                  ["Allow client downloads", allowDownload, setAllowDownload],
                  ["Allow comments", allowComments, setAllowComments],
                  ["Allow approve/reject", allowVoting, setAllowVoting],
                  ["Allow favorites", allowFavorites, setAllowFavorites],
                  ["Show filenames", showFilenames, setShowFilenames],
                  [
                    "Require guest name & email",
                    requireGuestInfo,
                    setRequireGuestInfo,
                  ],
                  [
                    "Notify me on activity",
                    notifyOnActivity,
                    setNotifyOnActivity,
                  ],
                ] as const
              ).map(([label, value, setter]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3"
                >
                  <Label>{label}</Label>
                  <Switch checked={value} onCheckedChange={setter} />
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button type="submit" disabled={pending}>
                {pending ? "Creating…" : submitLabel}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
