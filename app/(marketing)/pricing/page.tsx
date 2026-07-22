import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ReadyCta } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple FrameDeck pricing — Free, Pro, and Premium plans for photographers and studios.",
};

const tiers = [
  {
    name: "Free",
    price: "$0",
    detail: "For starting out and sharing with friends and family.",
    features: ["2GB storage", "3 galleries", "Client share links", "Comments & approvals"],
    cta: "Start free",
    featured: false,
  },
  {
    name: "Pro",
    price: "$10",
    detail: "Our most popular plan. Perfect for freelancers and studios.",
    features: [
      "500GB storage",
      "Unlimited galleries",
      "Password-protected shares",
      "Custom branding",
      "Download controls",
    ],
    cta: "Get Pro",
    featured: true,
  },
  {
    name: "Premium",
    price: "$19",
    detail: "For professionals who need advanced delivery controls.",
    features: [
      "1TB storage",
      "Everything in Pro",
      "Share link expiration",
      "Priority support",
    ],
    cta: "Go Premium",
    featured: false,
  },
];

export default function PricingPage() {
  return (
    <>
      <main className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Pricing
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Choose the plan that fits your media sharing needs — from friends and
          family to professional client deliveries.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col rounded-2xl border p-6 ${
                tier.featured
                  ? "border-foreground/30 bg-secondary/60 shadow-sm"
                  : "border-border bg-background"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{tier.name}</h2>
                {tier.featured ? (
                  <span className="text-xs font-medium text-primary">Popular</span>
                ) : null}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{tier.detail}</p>
              <p className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight">
                  {tier.price}
                </span>
                <span className="text-sm text-muted-foreground">/month</span>
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm text-muted-foreground">
                {tier.features.map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
              <Button
                asChild
                className="mt-8 w-full"
                variant={tier.featured ? "default" : "outline"}
              >
                <Link href="/sign-up">{tier.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </main>
      <ReadyCta />
    </>
  );
}
