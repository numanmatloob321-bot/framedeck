import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Settings</h1>
        <p className="mt-1 text-muted-foreground">
          Account preferences and branding.
        </p>
      </div>

      <div className="rounded-xl border border-border/60 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <Badge variant="secondary">{user.planTier}</Badge>
        </div>
      </div>

      <div className="rounded-xl border border-border/60 p-6">
        <h2 className="font-medium">Branding</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Logo and accent color for client share pages.
        </p>
        <Button asChild className="mt-4" variant="outline">
          <Link href="/dashboard/settings/branding">Edit branding</Link>
        </Button>
      </div>
    </div>
  );
}
