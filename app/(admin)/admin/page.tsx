import type { Metadata } from "next";
import Link from "next/link";
import { Users, HardDrive, FolderOpen, Share2, CreditCard } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { formatBytes, formatCents, formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Admin",
};

export default async function AdminOverviewPage() {
  await requireAdmin();

  const [
    userCount,
    adminCount,
    galleryCount,
    shareCount,
    assetCount,
    storageAgg,
    paidUsers,
    revenueAgg,
    recentUsers,
    recentPayments,
    recentActivity,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: "ADMIN" } }),
    db.gallery.count(),
    db.share.count(),
    db.asset.count(),
    db.user.aggregate({ _sum: { storageUsed: true } }),
    db.user.count({
      where: { planTier: { in: ["PRO", "PREMIUM", "LIFETIME"] } },
    }),
    db.payment.aggregate({
      where: { status: "SUCCEEDED" },
      _sum: { amountCents: true },
      _count: true,
    }),
    db.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        planTier: true,
        role: true,
        createdAt: true,
      },
    }),
    db.payment.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
    db.activityEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
  ]);

  const stats = [
    {
      label: "Users",
      value: String(userCount),
      detail: `${adminCount} admin${adminCount === 1 ? "" : "s"}`,
      icon: Users,
    },
    {
      label: "Paying plans",
      value: String(paidUsers),
      detail: `${formatCents(revenueAgg._sum.amountCents ?? 0)} collected`,
      icon: CreditCard,
    },
    {
      label: "Storage used",
      value: formatBytes(storageAgg._sum.storageUsed ?? BigInt(0)),
      detail: `${assetCount} assets`,
      icon: HardDrive,
    },
    {
      label: "Galleries",
      value: String(galleryCount),
      detail: `${shareCount} shares`,
      icon: FolderOpen,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Platform overview</h1>
        <p className="mt-1 text-muted-foreground">
          Users, payments, and activity across FrameDeck.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-border/60 bg-card/40 p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{stat.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent signups</CardTitle>
              <CardDescription>Newest accounts on the platform</CardDescription>
            </div>
            <Link
              href="/admin/users"
              className="text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead className="text-right">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {user.name ?? "Unnamed"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {user.email}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="secondary">{user.planTier}</Badge>
                        {user.role === "ADMIN" ? (
                          <Badge>Admin</Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {formatDateTime(user.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent payments</CardTitle>
              <CardDescription>
                Stripe events land here in Phase 6
              </CardDescription>
            </div>
            <Link
              href="/admin/payments"
              className="text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {recentPayments.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No payments yet. They will appear after Stripe is connected.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {payment.user.name ?? "Customer"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {payment.user.email}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatCents(payment.amountCents, payment.currency)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary">{payment.status}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Share2 className="h-4 w-4" />
              Latest activity
            </CardTitle>
            <CardDescription>What the platform has been doing</CardDescription>
          </div>
          <Link
            href="/admin/activity"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentActivity.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No activity logged yet.
            </p>
          ) : (
            recentActivity.map((event) => (
              <div
                key={event.id}
                className="flex items-start justify-between gap-4 border-b border-border/40 pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm">{event.message}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {event.type}
                    {event.user?.email ? ` · ${event.user.email}` : ""}
                  </p>
                </div>
                <p className="shrink-0 text-xs text-muted-foreground">
                  {formatDateTime(event.createdAt)}
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
