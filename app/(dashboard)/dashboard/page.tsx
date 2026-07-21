import type { Metadata } from "next";
import Link from "next/link";
import { Images, Share2, Upload } from "lucide-react";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { formatBytes, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await requireUser();

  const [galleryCount, assetCount, shareCount] = await Promise.all([
    db.gallery.count({ where: { userId: user.id } }),
    db.asset.count({ where: { gallery: { userId: user.id } } }),
    db.share.count({ where: { userId: user.id } }),
  ]);

  const initials =
    user.name
      ?.split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ||
    user.email[0]?.toUpperCase() ||
    "U";

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Welcome back</h1>
        <p className="mt-1 text-muted-foreground">
          Upload media, organize galleries, and share with clients.
        </p>
      </div>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarFallback className="bg-secondary text-base">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">
                {user.name ?? "Your profile"}
              </CardTitle>
              <CardDescription className="mt-1">{user.email}</CardDescription>
            </div>
          </div>
          <Badge variant="secondary">{user.planTier}</Badge>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border/60 bg-secondary/30 p-4">
            <p className="text-xs text-muted-foreground">Storage</p>
            <p className="mt-1 text-sm font-medium">
              {formatBytes(user.storageUsed)} / {formatBytes(user.storageLimit)}
            </p>
          </div>
          <div className="rounded-lg border border-border/60 bg-secondary/30 p-4">
            <p className="text-xs text-muted-foreground">Content</p>
            <p className="mt-1 text-sm font-medium">
              {galleryCount} galleries · {assetCount} assets
            </p>
          </div>
          <div className="rounded-lg border border-border/60 bg-secondary/30 p-4">
            <p className="text-xs text-muted-foreground">Member since</p>
            <p className="mt-1 text-sm font-medium">
              {formatDate(user.createdAt)}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Images className="h-4 w-4" />
              Galleries
            </CardTitle>
            <CardDescription>
              {galleryCount} gallery{galleryCount === 1 ? "" : "ies"} ready.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm">
              <Link href="/dashboard/galleries">Open galleries</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="h-4 w-4" />
              Uploads
            </CardTitle>
            <CardDescription>
              {assetCount} file{assetCount === 1 ? "" : "s"} in your library.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/galleries">Upload media</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Share2 className="h-4 w-4" />
              Shares
            </CardTitle>
            <CardDescription>
              {shareCount} client link{shareCount === 1 ? "" : "s"} live.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" variant="outline">
              <Link href="/dashboard/galleries">Create a share</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
