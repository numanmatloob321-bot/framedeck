import type { Metadata } from "next";
import Link from "next/link";
import { Share2, ExternalLink, Settings2 } from "lucide-react";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Shares",
};

export default async function SharesPage() {
  const user = await requireUser();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const shares = await db.share.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      gallery: { select: { id: true, name: true } },
      _count: { select: { votes: true, comments: true } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Shares</h1>
        <p className="mt-1 text-muted-foreground">
          Every client link you generated. Open a portal to manage options and
          see activity.
        </p>
      </div>

      {shares.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/60 py-20 text-center">
          <Share2 className="mb-3 h-5 w-5 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No shares yet. Open a gallery and click Share.
          </p>
          <Link
            href="/dashboard/galleries"
            className="mt-4 text-sm underline underline-offset-4"
          >
            Go to galleries
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border/60">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Share</TableHead>
                <TableHead>Client link</TableHead>
                <TableHead>Activity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shares.map((share) => (
                <TableRow key={share.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/shares/${share.id}`}
                      className="font-medium hover:underline"
                    >
                      {share.title || share.gallery.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {share.clientName
                        ? `For ${share.clientName} · `
                        : ""}
                      {share.gallery.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDateTime(share.createdAt)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <a
                      href={`${appUrl}/s/${share.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-xs underline-offset-4 hover:underline"
                    >
                      /s/{share.slug}
                    </a>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {share.passwordHash ? (
                        <Badge variant="secondary">Password</Badge>
                      ) : null}
                      {share.expiresAt ? (
                        <Badge variant="secondary">Expires</Badge>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {share.viewCount} views · {share._count.votes} votes ·{" "}
                    {share._count.comments} comments
                  </TableCell>
                  <TableCell>
                    <Badge variant={share.isActive ? "default" : "secondary"}>
                      {share.isActive ? "Live" : "Disabled"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/shares/${share.id}`}>
                          <Settings2 className="mr-1.5 h-3.5 w-3.5" />
                          Portal
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="ghost">
                        <a
                          href={`/s/${share.slug}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
