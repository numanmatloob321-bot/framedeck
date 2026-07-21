import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { formatBytes, formatDateTime } from "@/lib/format";
import { UserRoleSelect } from "@/components/admin/user-role-select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Users · Admin",
};

export default async function AdminUsersPage() {
  const admin = await requireAdmin();

  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      planTier: true,
      storageUsed: true,
      storageLimit: true,
      stripeCustomerId: true,
      stripeSubId: true,
      createdAt: true,
      _count: {
        select: {
          galleries: true,
          shares: true,
          payments: true,
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Users</h1>
        <p className="mt-1 text-muted-foreground">
          {users.length} account{users.length === 1 ? "" : "s"} on FrameDeck.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Content</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {user.name ?? "Unnamed"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {user.email}
                    </span>
                    {user.stripeCustomerId ? (
                      <span className="mt-1 font-mono text-[10px] text-muted-foreground">
                        {user.stripeCustomerId}
                      </span>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{user.planTier}</Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatBytes(user.storageUsed)} /{" "}
                  {formatBytes(user.storageLimit)}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {user._count.galleries} galleries · {user._count.shares}{" "}
                  shares · {user._count.payments} payments
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDateTime(user.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <UserRoleSelect
                    userId={user.id}
                    role={user.role}
                    disabled={user.id === admin.id}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
