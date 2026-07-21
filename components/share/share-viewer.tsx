"use client";

import { useEffect, useMemo, useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { Heart, Check, X, MessageSquare, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type ShareAsset = {
  id: string;
  filename: string;
  thumbUrl: string | null;
  previewUrl: string | null;
};

type ShareViewerProps = {
  slug: string;
  brandColor: string;
  brandLogo?: string | null;
  ownerName?: string | null;
  galleryName: string;
  message?: string | null;
  clientName?: string | null;
  allowDownload: boolean;
  allowComments: boolean;
  allowVoting: boolean;
  allowFavorites: boolean;
  showFilenames: boolean;
  requireGuestInfo: boolean;
  assets: ShareAsset[];
  initialVotes: Record<string, string>;
};

export function ShareViewer({
  slug,
  brandColor,
  brandLogo,
  ownerName,
  galleryName,
  message,
  clientName,
  allowDownload,
  allowComments,
  allowVoting,
  allowFavorites,
  showFilenames,
  requireGuestInfo,
  assets,
  initialVotes,
}: ShareViewerProps) {
  const [index, setIndex] = useState(-1);
  const [votes, setVotes] = useState(initialVotes);
  const [comment, setComment] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");

  useEffect(() => {
    setGuestName(localStorage.getItem("fd_guest_name") ?? "");
    setGuestEmail(localStorage.getItem("fd_guest_email") ?? "");
  }, []);

  const slides = useMemo(
    () =>
      assets.map((asset) => ({
        src: asset.previewUrl || asset.thumbUrl || "",
        title: asset.filename,
      })),
    [assets]
  );

  const current = index >= 0 ? assets[index] : null;

  function ensureGuest() {
    if (!requireGuestInfo) return true;
    if (!guestName || !guestEmail) {
      toast.error("Please enter your name and email first");
      return false;
    }
    localStorage.setItem("fd_guest_name", guestName);
    localStorage.setItem("fd_guest_email", guestEmail);
    return true;
  }

  async function vote(status: "APPROVED" | "REJECTED" | "FAVORITE") {
    if (!current) return;
    if (status === "FAVORITE" && !allowFavorites) return;
    if ((status === "APPROVED" || status === "REJECTED") && !allowVoting) return;
    if (!ensureGuest()) return;

    const res = await fetch(`/api/shares/${slug}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assetId: current.id,
        status,
        guestName: guestName || undefined,
        guestEmail: guestEmail || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Vote failed");
      return;
    }
    setVotes((prev) => ({ ...prev, [current.id]: status }));
    toast.success(status.toLowerCase());
  }

  async function submitComment() {
    if (!current || !allowComments) return;
    if (!guestName || !guestEmail) {
      toast.error("Add your name and email first");
      return;
    }
    localStorage.setItem("fd_guest_name", guestName);
    localStorage.setItem("fd_guest_email", guestEmail);

    const res = await fetch(`/api/shares/${slug}/comment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assetId: current.id,
        body: comment,
        guestName,
        guestEmail,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Comment failed");
      return;
    }
    setComment("");
    toast.success("Comment sent");
  }

  async function downloadApproved() {
    const approved = Object.entries(votes)
      .filter(([, status]) => status === "APPROVED" || status === "FAVORITE")
      .map(([id]) => id);

    if (approved.length === 0) {
      toast.error("Approve some photos first");
      return;
    }
    if (!guestEmail) {
      toast.error("Enter your email to receive the download link");
      return;
    }

    const res = await fetch(`/api/shares/${slug}/zip`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assetIds: approved,
        guestEmail,
        guestName: guestName || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Zip failed");
      return;
    }
    toast.success(data.message);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            {brandLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brandLogo} alt="" className="h-8 w-auto" />
            ) : (
              <span
                className="font-serif text-2xl tracking-tight"
                style={{ color: brandColor }}
              >
                {ownerName || "FrameDeck"}
              </span>
            )}
            <div>
              <p className="text-sm font-medium">{galleryName}</p>
              <p className="text-xs text-muted-foreground">
                {clientName ? `For ${clientName}` : "Client preview"}
              </p>
            </div>
          </div>
          {allowDownload ? (
            <Button
              size="sm"
              onClick={downloadApproved}
              style={{ background: brandColor, color: "#111" }}
            >
              <Download className="mr-2 h-4 w-4" />
              Download approved
            </Button>
          ) : null}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {message ? (
          <p className="mb-6 max-w-2xl text-sm text-muted-foreground">{message}</p>
        ) : null}

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <Input
            placeholder="Your name"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            required={requireGuestInfo}
          />
          <Input
            placeholder="Your email"
            type="email"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            required={requireGuestInfo}
          />
        </div>

        <div className="columns-2 gap-3 md:columns-3 xl:columns-4">
          {assets.map((asset, i) => (
            <button
              key={asset.id}
              type="button"
              className="mb-3 block w-full break-inside-avoid overflow-hidden rounded-lg"
              onClick={() => setIndex(i)}
            >
              {asset.thumbUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={asset.thumbUrl} alt={asset.filename} className="w-full" />
              ) : (
                <div className="aspect-[4/5] bg-secondary/40" />
              )}
              <div className="mt-2 flex flex-wrap items-center gap-1">
                {showFilenames ? (
                  <span className="truncate text-xs text-muted-foreground">
                    {asset.filename}
                  </span>
                ) : null}
                {votes[asset.id] ? (
                  <Badge variant="secondary">{votes[asset.id]}</Badge>
                ) : null}
              </div>
            </button>
          ))}
        </div>
      </main>

      <Lightbox
        open={index >= 0}
        close={() => setIndex(-1)}
        index={index}
        slides={slides}
        on={{ view: ({ index: i }) => setIndex(i) }}
      />

      {current ? (
        <div className="fixed inset-x-0 bottom-0 z-[10000] border-t border-white/10 bg-black/80 p-3 text-white backdrop-blur">
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            {showFilenames ? (
              <p className="truncate text-sm">{current.filename}</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {allowFavorites ? (
                <Button size="sm" variant="secondary" onClick={() => vote("FAVORITE")}>
                  <Heart className="mr-1 h-4 w-4" /> Favorite
                </Button>
              ) : null}
              {allowVoting ? (
                <>
                  <Button size="sm" variant="secondary" onClick={() => vote("APPROVED")}>
                    <Check className="mr-1 h-4 w-4" /> Approve
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => vote("REJECTED")}>
                    <X className="mr-1 h-4 w-4" /> Reject
                  </Button>
                </>
              ) : null}
            </div>
            {allowComments ? (
              <div className="flex gap-2">
                <Input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment…"
                  className="bg-black/40 text-white"
                />
                <Button size="sm" onClick={submitComment}>
                  <MessageSquare className="h-4 w-4" />
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
