import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { formatCents, formatDateTime } from "@/lib/format";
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
  title: "Payments · Admin",
};

export default async function AdminPaymentsPage() {
  await requireAdmin();

  const [payments, totals] = await Promise.all([
    db.payment.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            planTier: true,
          },
        },
      },
    }),
    db.payment.groupBy({
      by: ["status"],
      _sum: { amountCents: true },
      _count: true,
    }),
  ]);

  const succeeded = totals.find((t) => t.status === "SUCCEEDED");
  const failed = totals.find((t) => t.status === "FAILED");
  const pending = totals.find((t) => t.status === "PENDING");

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Payments</h1>
        <p className="mt-1 text-muted-foreground">
          Subscription and one-time charges from Stripe.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border/60 p-5">
          <p className="text-sm text-muted-foreground">Succeeded</p>
          <p className="mt-2 text-2xl font-semibold">
            {formatCents(succeeded?._sum.amountCents ?? 0)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {succeeded?._count ?? 0} payment{(succeeded?._count ?? 0) === 1 ? "" : "s"}
          </p>
        </div>
        <div className="rounded-xl border border-border/60 p-5">
          <p className="text-sm text-muted-foreground">Pending</p>
          <p className="mt-2 text-2xl font-semibold">
            {formatCents(pending?._sum.amountCents ?? 0)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {pending?._count ?? 0} payment{(pending?._count ?? 0) === 1 ? "" : "s"}
          </p>
        </div>
        <div className="rounded-xl border border-border/60 p-5">
          <p className="text-sm text-muted-foreground">Failed</p>
          <p className="mt-2 text-2xl font-semibold">
            {formatCents(failed?._sum.amountCents ?? 0)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {failed?._count ?? 0} payment{(failed?._count ?? 0) === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border/60">
        {payments.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">
              No payment records yet. When Stripe webhooks land in Phase 6,
              every charge will show here with customer, amount, plan, and
              status.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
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
                  <TableCell>
                    <Badge variant="secondary">
                      {payment.planTier ?? payment.user.planTier}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        payment.status === "SUCCEEDED"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {payment.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-[180px] truncate font-mono text-xs text-muted-foreground">
                    {payment.stripePaymentId ??
                      payment.stripeInvoiceId ??
                      payment.description ??
                      "—"}
                  </TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">
                    {formatDateTime(payment.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
