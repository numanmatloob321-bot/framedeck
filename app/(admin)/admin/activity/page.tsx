import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Activity · Admin",
};

export default async function AdminActivityPage() {
  await requireAdmin();

  const events = await db.activityEvent.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Activity</h1>
        <p className="mt-1 text-muted-foreground">
          Signups, admin actions, payments, and platform events.
        </p>
      </div>

      <div className="space-y-3">
        {events.length === 0 ? (
          <div className="rounded-xl border border-border/60 px-6 py-16 text-center text-sm text-muted-foreground">
            No activity yet. New signups and admin actions will appear here.
          </div>
        ) : (
          events.map((event) => (
            <div
              key={event.id}
              className="rounded-xl border border-border/60 px-4 py-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-medium">{event.message}</p>
                  <p className="text-xs text-muted-foreground">
                    {event.user?.email ?? "System"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{event.type}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(event.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
