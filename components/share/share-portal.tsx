"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Copy,
  ExternalLink,
  Link2,
  Trash2,
  Power,
  Check,
  X,
  Heart,
  MessageSquare,
} from "lucide-react";
import {
  deleteShare,
  toggleShareActive,
  updateShare,
} from "@/app/(dashboard)/actions/shares";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";

type PortalShare = {
  id: string;
  slug: string;
  title: string | null;
  clientName: string | null;
  message: string | null;
  allowDownload: boolean;
  allowComments: boolean;
  allowVoting: boolean;
  allowFavorites: boolean;
  showFilenames: boolean;
  requireGuestInfo: boolean;
  notifyOnActivity: boolean;
  isActive: boolean;
  hasPassword: boolean;
  expiresAt: string | null;
  viewCount: number;
  galleryId: string;
  galleryName: string;
};

type VoteRow = {
  id: string;
  status: string;
  guestName: string | null;
  guestEmail: string | null;
  createdAt: string;
  asset: { id: string; filename: string; thumbUrl: string | null };
};

type CommentRow = {
  id: string;
  body: string;
  guestName: string | null;
  guestEmail: string | null;
  createdAt: string;
  asset: { id: string; filename: string };
};

export function SharePortal({
  share,
  shareUrl,
  canPassword,
  canExpiry,
  votes,
  comments,
  stats,
}: {
  share: PortalShare;
  shareUrl: string;
  canPassword: boolean;
  canExpiry: boolean;
  votes: VoteRow[];
  comments: CommentRow[];
  stats: {
    approved: number;
    rejected: number;
    favorite: number;
    comments: number;
  };
}) {
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState(share.title ?? "");
  const [clientName, setClientName] = useState(share.clientName ?? "");
  const [message, setMessage] = useState(share.message ?? "");
  const [slug, setSlug] = useState(share.slug);
  const [password, setPassword] = useState("");
  const [clearPassword, setClearPassword] = useState(false);
  const [expiresAt, setExpiresAt] = useState(
    share.expiresAt ? share.expiresAt.slice(0, 10) : ""
  );
  const [flags, setFlags] = useState({
    allowDownload: share.allowDownload,
    allowComments: share.allowComments,
    allowVoting: share.allowVoting,
    allowFavorites: share.allowFavorites,
    showFilenames: share.showFilenames,
    requireGuestInfo: share.requireGuestInfo,
    notifyOnActivity: share.notifyOnActivity,
    isActive: share.isActive,
  });

  function save() {
    startTransition(async () => {
      const result = await updateShare({
        shareId: share.id,
        title,
        clientName,
        message,
        slug,
        password: password || undefined,
        clearPassword,
        expiresAt: expiresAt || null,
        ...flags,
      });
      if (result?.error) toast.error(result.error);
      else {
        toast.success("Share portal updated");
        setPassword("");
        setClearPassword(false);
      }
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            <Link href="/dashboard/shares" className="hover:underline">
              Shares
            </Link>{" "}
            / portal
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight">
            {title || share.galleryName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {clientName
              ? `Shared with ${clientName}`
              : "Your private share portal"}{" "}
            ·{" "}
            <Link
              href={`/dashboard/galleries/${share.galleryId}`}
              className="hover:underline"
            >
              {share.galleryName}
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={flags.isActive ? "default" : "secondary"}>
            {flags.isActive ? "Live" : "Disabled"}
          </Badge>
          {share.hasPassword ? <Badge variant="secondary">Password</Badge> : null}
        </div>
      </div>

      <div className="rounded-xl border border-border/60 p-5">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Link2 className="h-4 w-4" />
          Client share link
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Input value={shareUrl} readOnly className="font-mono text-sm" />
          <Button
            type="button"
            variant="secondary"
            onClick={async () => {
              await navigator.clipboard.writeText(shareUrl);
              toast.success("Link copied");
            }}
          >
            <Copy className="mr-2 h-4 w-4" />
            Copy
          </Button>
          <Button asChild>
            <a href={shareUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" />
              Open client view
            </a>
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          This is the link you send to your client. They do not need an account.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: "Views", value: share.viewCount, icon: ExternalLink },
          { label: "Approved", value: stats.approved, icon: Check },
          { label: "Favorites", value: stats.favorite, icon: Heart },
          { label: "Comments", value: stats.comments, icon: MessageSquare },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-border/60 p-4"
          >
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              {item.label}
              <item.icon className="h-3.5 w-3.5" />
            </div>
            <p className="mt-2 text-2xl font-semibold">{item.value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="settings">
        <TabsList>
          <TabsTrigger value="settings">Options</TabsTrigger>
          <TabsTrigger value="votes">
            Votes ({votes.length})
          </TabsTrigger>
          <TabsTrigger value="comments">
            Comments ({comments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="mt-4 space-y-6">
          <div className="grid gap-4 rounded-xl border border-border/60 p-5 sm:grid-cols-2">
            <div>
              <Label>Client name</Label>
              <Input
                className="mt-2"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
              />
            </div>
            <div>
              <Label>Share title</Label>
              <Input
                className="mt-2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Message</Label>
              <Input
                className="mt-2"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <div>
              <Label>Slug</Label>
              <Input
                className="mt-2"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </div>
            <div>
              <Label>Password {canPassword ? "" : "(Pro+)"}</Label>
              <Input
                className="mt-2"
                type="password"
                value={password}
                disabled={!canPassword}
                placeholder={share.hasPassword ? "••••••••" : "Set password"}
                onChange={(e) => setPassword(e.target.value)}
              />
              {share.hasPassword ? (
                <label className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={clearPassword}
                    onChange={(e) => setClearPassword(e.target.checked)}
                  />
                  Remove password
                </label>
              ) : null}
            </div>
            {canExpiry ? (
              <div className="sm:col-span-2">
                <Label>Expires</Label>
                <Input
                  className="mt-2"
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </div>
            ) : null}
          </div>

          <div className="space-y-3 rounded-xl border border-border/60 p-5">
            {(
              [
                ["Link is active", "isActive"],
                ["Allow download", "allowDownload"],
                ["Allow comments", "allowComments"],
                ["Allow approve/reject", "allowVoting"],
                ["Allow favorites", "allowFavorites"],
                ["Show filenames", "showFilenames"],
                ["Require guest name & email", "requireGuestInfo"],
                ["Notify me on activity", "notifyOnActivity"],
              ] as const
            ).map(([label, key]) => (
              <div key={key} className="flex items-center justify-between">
                <Label>{label}</Label>
                <Switch
                  checked={flags[key]}
                  onCheckedChange={(v) =>
                    setFlags((prev) => ({ ...prev, [key]: v }))
                  }
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={save} disabled={pending}>
              {pending ? "Saving…" : "Save options"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                startTransition(async () => {
                  const next = !flags.isActive;
                  const result = await toggleShareActive(share.id, next);
                  if (result?.error) toast.error(result.error);
                  else {
                    setFlags((p) => ({ ...p, isActive: next }));
                    toast.success(next ? "Share enabled" : "Share disabled");
                  }
                });
              }}
            >
              <Power className="mr-2 h-4 w-4" />
              {flags.isActive ? "Disable link" : "Enable link"}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (!confirm("Delete this share link permanently?")) return;
                startTransition(async () => {
                  await deleteShare(share.id);
                });
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete share
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="votes" className="mt-4">
          {votes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border/60 px-6 py-12 text-center text-sm text-muted-foreground">
              No client votes yet.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border/60">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Guest</TableHead>
                    <TableHead className="text-right">When</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {votes.map((vote) => (
                    <TableRow key={vote.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {vote.asset.thumbUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={vote.asset.thumbUrl}
                              alt=""
                              className="h-10 w-10 rounded object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded bg-secondary">
                              {vote.status === "REJECTED" ? (
                                <X className="h-4 w-4" />
                              ) : (
                                <Check className="h-4 w-4" />
                              )}
                            </div>
                          )}
                          <span className="text-sm">{vote.asset.filename}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{vote.status}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {vote.guestName || "Guest"}
                        {vote.guestEmail ? ` · ${vote.guestEmail}` : ""}
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {formatDateTime(new Date(vote.createdAt))}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="comments" className="mt-4 space-y-3">
          {comments.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border/60 px-6 py-12 text-center text-sm text-muted-foreground">
              No comments yet.
            </p>
          ) : (
            comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-xl border border-border/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium">
                    {comment.guestName || "Guest"} on {comment.asset.filename}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(new Date(comment.createdAt))}
                  </p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {comment.body}
                </p>
              </div>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
