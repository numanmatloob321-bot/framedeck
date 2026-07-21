import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import {
  applyPlanToUser,
  getStripe,
  resolvePlanFromSubscription,
} from "@/lib/stripe";
import { PLAN_LIMITS } from "@/lib/plans";
import { logActivity } from "@/lib/activity";

export async function POST(request: Request) {
  const stripe = getStripe();
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error("Stripe webhook signature failed:", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        if (!userId) break;

        const subscriptionId =
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription?.id;

        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          const plan = resolvePlanFromSubscription(subscription);
          await applyPlanToUser(userId, plan, subscription.id);
          await logActivity({
            userId,
            type: "PLAN_UPGRADED",
            message: `Upgraded to ${plan}`,
            meta: { subscriptionId },
          });
        }
        break;
      }
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId =
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer.id;
        const user = await db.user.findFirst({
          where: { stripeCustomerId: customerId },
        });
        if (!user) break;
        const plan = resolvePlanFromSubscription(subscription);
        await applyPlanToUser(user.id, plan, subscription.id);
        break;
      }
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId =
          typeof subscription.customer === "string"
            ? subscription.customer
            : subscription.customer.id;
        const user = await db.user.findFirst({
          where: { stripeCustomerId: customerId },
        });
        if (!user) break;
        await applyPlanToUser(user.id, "FREE", null);
        await db.user.update({
          where: { id: user.id },
          data: {
            stripeSubId: null,
            storageLimit: PLAN_LIMITS.FREE.storageLimit,
          },
        });
        break;
      }
      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId =
          typeof invoice.customer === "string"
            ? invoice.customer
            : invoice.customer?.id;
        if (!customerId) break;
        const user = await db.user.findFirst({
          where: { stripeCustomerId: customerId },
        });
        if (!user) break;

        const paymentIntent = (invoice as Stripe.Invoice & {
          payment_intent?: string | { id: string } | null;
        }).payment_intent;

        await db.payment.create({
          data: {
            userId: user.id,
            stripePaymentId:
              typeof paymentIntent === "string"
                ? paymentIntent
                : paymentIntent?.id,
            stripeInvoiceId: invoice.id,
            amountCents: invoice.amount_paid,
            currency: invoice.currency,
            status: "SUCCEEDED",
            planTier: user.planTier,
            description: invoice.lines.data[0]?.description ?? "Subscription",
          },
        });
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId =
          typeof invoice.customer === "string"
            ? invoice.customer
            : invoice.customer?.id;
        if (!customerId) break;
        const user = await db.user.findFirst({
          where: { stripeCustomerId: customerId },
        });
        if (!user) break;
        await db.payment.create({
          data: {
            userId: user.id,
            stripeInvoiceId: invoice.id,
            amountCents: invoice.amount_due,
            currency: invoice.currency,
            status: "FAILED",
            planTier: user.planTier,
            description: "Payment failed",
          },
        });
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error("Stripe webhook handler failed:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
