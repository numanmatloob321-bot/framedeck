import Stripe from "stripe";
import { PLAN_LIMITS, planFromStripePrice } from "@/lib/plans";
import type { PlanTier } from "@prisma/client";
import { db } from "@/lib/db";

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export async function ensureStripeCustomer(user: {
  id: string;
  email: string;
  name: string | null;
  stripeCustomerId: string | null;
}) {
  const stripe = getStripe();

  if (user.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  const customer = await stripe.customers.create({
    email: user.email,
    name: user.name ?? undefined,
    metadata: { userId: user.id },
  });

  await db.user.update({
    where: { id: user.id },
    data: { stripeCustomerId: customer.id },
  });

  return customer.id;
}

export async function applyPlanToUser(
  userId: string,
  planTier: PlanTier,
  stripeSubId?: string | null
) {
  const limits = PLAN_LIMITS[planTier];
  await db.user.update({
    where: { id: userId },
    data: {
      planTier,
      storageLimit: limits.storageLimit,
      ...(stripeSubId === undefined ? {} : { stripeSubId }),
    },
  });
}

export function resolvePlanFromSubscription(
  subscription: Stripe.Subscription
): PlanTier {
  const priceId = subscription.items.data[0]?.price.id;
  return planFromStripePrice(priceId) ?? "FREE";
}
