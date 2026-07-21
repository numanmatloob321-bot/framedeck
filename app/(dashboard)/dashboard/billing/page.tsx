import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { PLAN_LIMITS } from "@/lib/plans";
import { formatBytes } from "@/lib/format";
import { isStripeConfigured } from "@/lib/stripe";
import {
  createBillingPortalSession,
  upgradeToPremium,
  upgradeToPro,
} from "@/app/(dashboard)/actions/billing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Billing",
};

export default async function BillingPage({
  searchParams,
}: {
  searchParams: { success?: string; canceled?: string };
}) {
  const user = await requireUser();
  const current = PLAN_LIMITS[user.planTier];
  const stripeReady = isStripeConfigured();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Billing</h1>
        <p className="mt-1 text-muted-foreground">
          Manage your plan and storage quota.
        </p>
      </div>

      {searchParams.success ? (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm">
          Subscription updated successfully.
        </p>
      ) : null}
      {searchParams.canceled ? (
        <p className="rounded-lg border border-border/60 px-4 py-3 text-sm text-muted-foreground">
          Checkout canceled.
        </p>
      ) : null}

      <div className="rounded-xl border border-border/60 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Current plan</p>
            <h2 className="mt-1 text-2xl font-semibold">{current.label}</h2>
          </div>
          <Badge>{user.planTier}</Badge>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Storage: {formatBytes(user.storageUsed)} /{" "}
          {formatBytes(user.storageLimit)}
        </p>
        {user.stripeSubId ? (
          <form action={createBillingPortalSession} className="mt-6">
            <Button type="submit" variant="outline">
              Manage subscription
            </Button>
          </form>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border/60 p-6">
          <p className="text-sm text-muted-foreground">Pro</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">$10/mo</p>
          <p className="mt-2 text-sm text-muted-foreground">
            500GB · unlimited galleries · branding · passwords
          </p>
          <form action={upgradeToPro} className="mt-6">
            <Button
              type="submit"
              className="w-full"
              disabled={!stripeReady || user.planTier === "PRO"}
            >
              Upgrade to Pro
            </Button>
          </form>
        </div>
        <div className="rounded-xl border border-border/60 p-6">
          <p className="text-sm text-muted-foreground">Premium</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">$19/mo</p>
          <p className="mt-2 text-sm text-muted-foreground">
            1TB · share expiry · priority support
          </p>
          <form action={upgradeToPremium} className="mt-6">
            <Button
              type="submit"
              className="w-full"
              disabled={!stripeReady || user.planTier === "PREMIUM"}
            >
              Upgrade to Premium
            </Button>
          </form>
        </div>
      </div>

      {!stripeReady ? (
        <p className="text-sm text-muted-foreground">
          Stripe keys are not configured yet. Add STRIPE_SECRET_KEY and price
          IDs to enable checkout.
        </p>
      ) : null}

      <div className="rounded-xl border border-dashed border-border/60 p-6">
        <h3 className="font-medium">PayPal</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          PayPal Subscriptions can be added as a secondary checkout. Use Stripe
          for now; PayPal button lands when credentials are provided.
        </p>
        <Button className="mt-4" variant="outline" disabled>
          Pay with PayPal
        </Button>
      </div>
    </div>
  );
}
