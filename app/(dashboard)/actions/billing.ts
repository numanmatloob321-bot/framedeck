"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { ensureStripeCustomer, getStripe, isStripeConfigured } from "@/lib/stripe";

export async function createCheckoutSession(plan: "PRO" | "PREMIUM") {
  const user = await requireUser();

  if (!isStripeConfigured()) {
    throw new Error("Stripe is not configured");
  }

  const priceId =
    plan === "PRO"
      ? process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO
      : process.env.NEXT_PUBLIC_STRIPE_PRICE_PREMIUM;

  if (!priceId) {
    throw new Error("Stripe price IDs are missing");
  }

  const stripe = getStripe();
  const customerId = await ensureStripeCustomer(user);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard/billing?success=1`,
    cancel_url: `${appUrl}/dashboard/billing?canceled=1`,
    metadata: { userId: user.id, plan },
    allow_promotion_codes: true,
  });

  if (!session.url) {
    throw new Error("Unable to create checkout session");
  }
  redirect(session.url);
}

export async function createBillingPortalSession() {
  const user = await requireUser();
  if (!isStripeConfigured()) {
    throw new Error("Stripe is not configured");
  }
  if (!user.stripeCustomerId) {
    throw new Error("No billing customer yet");
  }

  const stripe = getStripe();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${appUrl}/dashboard/billing`,
  });

  redirect(session.url);
}

export async function upgradeToPro() {
  await createCheckoutSession("PRO");
}

export async function upgradeToPremium() {
  await createCheckoutSession("PREMIUM");
}
