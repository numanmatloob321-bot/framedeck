import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const tiers = [
  {
    name: "Free",
    price: "$0",
    detail: "2GB · 3 galleries",
    cta: "Start free",
    href: "/sign-up",
    featured: false,
  },
  {
    name: "Pro",
    price: "$10",
    detail: "500GB · unlimited galleries",
    cta: "Get Pro",
    href: "/sign-up",
    featured: true,
  },
  {
    name: "Premium",
    price: "$19",
    detail: "1TB · expiry · priority",
    cta: "Go Premium",
    href: "/sign-up",
    featured: false,
  },
];

export default function LandingPage() {
  return (
    <main>
      <section className="relative min-h-screen overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,hsl(40_30%_22%_/_0.45),transparent_55%),radial-gradient(ellipse_50%_40%_at_90%_20%,hsl(200_25%_20%_/_0.35),transparent_50%),linear-gradient(180deg,hsl(240_10%_4%),hsl(240_12%_7%)_45%,hsl(240_10%_4%))]" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(hsl(0_0%_100%_/_0.08)_1px,transparent_1px),linear-gradient(90deg,hsl(0_0%_100%_/_0.08)_1px,transparent_1px)] [background-size:64px_64px]" />

        <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 pb-20 pt-28">
          <div className="max-w-2xl">
            <p className="mb-5 font-serif text-5xl tracking-tight text-foreground sm:text-6xl md:text-7xl">
              FrameDeck
            </p>
            <h1 className="max-w-xl text-balance text-2xl font-medium tracking-tight text-foreground/90 sm:text-3xl">
              Client galleries that feel like your brand.
            </h1>
            <p className="mt-4 max-w-lg text-pretty text-base text-muted-foreground sm:text-lg">
              Share photos and video for preview, approval, and download — no
              client login required.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link href="/sign-up">Sign up free</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="#pricing">See pricing</Link>
              </Button>
            </div>
          </div>

          <div className="mt-16 w-full max-w-4xl">
            <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950 shadow-2xl shadow-black/40">
              <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="ml-3 text-xs text-muted-foreground">
                  framedeck.app / s / wedding-smith-2026
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 p-4 sm:grid-cols-4 sm:gap-3 sm:p-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="aspect-[4/5] rounded-md bg-gradient-to-br from-zinc-700/40 via-zinc-800/60 to-zinc-900"
                    style={{
                      backgroundImage: `linear-gradient(${135 + i * 18}deg, hsl(${30 + i * 12} 12% ${18 + (i % 3) * 4}%), hsl(${220 + i * 8} 10% ${10 + (i % 2) * 3}%))`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="border-t border-border/60 bg-background py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-xl">
            <h2 className="font-serif text-4xl tracking-tight">Simple pricing</h2>
            <p className="mt-3 text-muted-foreground">
              Start free. Upgrade when your client list grows.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative rounded-xl border p-6 ${
                  tier.featured
                    ? "border-foreground/20 bg-secondary/40"
                    : "border-border bg-card/40"
                }`}
              >
                {tier.featured ? (
                  <Badge className="absolute right-4 top-4">Popular</Badge>
                ) : null}
                <p className="text-sm font-medium text-muted-foreground">
                  {tier.name}
                </p>
                <p className="mt-2 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight">
                    {tier.price}
                  </span>
                  {tier.price !== "$0" ? (
                    <span className="text-sm text-muted-foreground">/mo</span>
                  ) : null}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{tier.detail}</p>
                <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-foreground" />
                    Branded share links
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-foreground" />
                    Client approve & comment
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-foreground" />
                    Resumable uploads
                  </li>
                </ul>
                <Button
                  asChild
                  className="mt-8 w-full"
                  variant={tier.featured ? "default" : "outline"}
                >
                  <Link href={tier.href}>{tier.cta}</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60 py-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-sm text-muted-foreground">
          <span>FrameDeck</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </main>
  );
}
