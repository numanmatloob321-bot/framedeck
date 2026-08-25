"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReadyCta } from "@/components/marketing/page-shell";

const fileTypes = [
  { name: "JPEG", ext: ".JPG" },
  { name: "PNG", ext: ".PNG" },
  { name: "HEIC", ext: ".HEIC" },
  { name: "RAW", ext: ".RAW" },
  { name: "DNG", ext: ".DNG" },
  { name: "TIFF", ext: ".TIFF" },
  { name: "PSD", ext: ".PSD" },
  { name: "PDF", ext: ".PDF" },
  { name: "MP4", ext: ".MP4" },
  { name: "MOV", ext: ".MOV" },
];

const orgFeatures = [
  {
    title: "Drag & Drop",
    body: "Move assets between galleries with an intuitive drag-and-drop workflow.",
  },
  {
    title: "Nested galleries",
    body: "Build sub-galleries for shoots, selects, and finals without losing structure.",
  },
  {
    title: "Tags",
    body: "Tag media so you can find campaign assets in seconds.",
  },
  {
    title: "Filters",
    body: "Filter by type, status, and tags when a project gets large.",
  },
];

const collabTabs = [
  {
    id: "approve",
    label: "Approvals",
    body: "Clients approve or decline media so you can filter favorites and move to delivery without email chaos.",
  },
  {
    id: "comments",
    label: "Comments",
    body: "Leave comments on frames to keep feedback tied to the exact shot — not buried in a thread.",
  },
  {
    id: "downloads",
    label: "Downloads",
    body: "Control who can download and at what quality. Keep proofs safe until finals are ready.",
  },
  {
    id: "branding",
    label: "Branding",
    body: "Custom themes, logos, and share styling so every gallery feels like your studio.",
  },
];

const shareExtras = [
  {
    title: "Passwords",
    body: "Protect shares with a password when the work is confidential.",
  },
  {
    title: "Notifications",
    body: "Get notified when clients comment or change approval status.",
  },
  {
    title: "Expiry",
    body: "Set share link expiration on Premium so old deliveries don’t linger forever.",
  },
  {
    title: "Fast downloads",
    body: "Clients pull what they need instantly — no waiting on zip queues.",
  },
];

const faqs = [
  {
    q: "What is FrameDeck?",
    a: "FrameDeck is media sharing for photographers, videographers, and studios. Upload into galleries, send a branded share link, and let clients preview, approve, comment, and download — no login required.",
  },
  {
    q: "What file types are supported?",
    a: "Photos, video, RAW, HEIC, TIFF, PSD, PDF, and more. If it’s client delivery media, FrameDeck is built to handle it.",
  },
  {
    q: "Do I need a credit card to sign up?",
    a: "No. Start on the Free plan with no card. Upgrade to Pro or Premium when you need more storage and branding.",
  },
  {
    q: "Can clients view shares without an account?",
    a: "Yes. Share one URL. Guests open it instantly — no signup wall.",
  },
  {
    q: "What happens if I go over storage?",
    a: "You’ll get a notification when you reach capacity. Upgrade your plan to keep uploading.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel whenever you like and keep access through the end of your billing cycle.",
  },
];

const fade = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay: 0.08 + i * 0.08,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

export function HomePage() {
  const [activeTab, setActiveTab] = useState(collabTabs[0].id);
  const active = collabTabs.find((t) => t.id === activeTab) ?? collabTabs[0];

  return (
    <main>
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_80%_20%,hsl(214_95%_92%_/_0.9),transparent_55%),linear-gradient(180deg,hsl(220_40%_98%),hsl(0_0%_100%))]" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-6 pb-16 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-24 lg:pt-20">
          <div>
            <motion.p
              className="text-4xl font-semibold italic tracking-tight sm:text-5xl"
              custom={0}
              variants={fade}
              initial="hidden"
              animate="show"
            >
              FrameDeck
            </motion.p>
            <motion.h1
              className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]"
              custom={1}
              variants={fade}
              initial="hidden"
              animate="show"
            >
              Your creative command center
            </motion.h1>
            <motion.p
              className="mt-5 max-w-lg text-pretty text-lg text-muted-foreground"
              custom={2}
              variants={fade}
              initial="hidden"
              animate="show"
            >
              Organize, preview, and collaborate on media. Create polished
              galleries, streamline client approvals, and finish projects faster.
            </motion.p>
            <motion.div
              className="mt-8 flex flex-wrap items-center gap-4"
              custom={3}
              variants={fade}
              initial="hidden"
              animate="show"
            >
              <Button asChild size="lg" className="gap-2">
                <Link href="/sign-up">
                  Start for free
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <CreditCard className="size-4" />
                No credit card required
              </p>
            </motion.div>
          </div>

          <motion.div
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeroVisual />
          </motion.div>
        </div>
      </section>

      <section className="border-b border-border py-14">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Built for photographers, studios & agencies
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm font-medium text-foreground/55">
            <span>Wedding studios</span>
            <span>Commercial shoots</span>
            <span>Video teams</span>
            <span>Marketing agencies</span>
            <span>Freelance creatives</span>
          </div>
        </div>
      </section>

      <section className="border-b border-border py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-medium text-primary">One home for photos</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Archive your files.
            </h2>
            <p className="mt-4 max-w-md text-muted-foreground">
              Store media in a secure place. Upload photos and video, organize
              into galleries, and expand storage as your client list grows —
              from Free to Pro and Premium.
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary">
            <Image
              src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1400&q=80"
              alt="Photographer reviewing frames"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-secondary/40 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            One home for everything.
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Upload the formats you already shoot. Stop bouncing between separate
            tools for RAW, video, and finals.
          </p>
          <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {fileTypes.map((f) => (
              <li
                key={f.ext}
                className="rounded-xl border border-border bg-background px-4 py-5"
              >
                <p className="text-sm font-medium">{f.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{f.ext}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Stay organized.
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Nested galleries, tags, and filters keep shoots tidy from upload to
            final delivery.
          </p>
          <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {orgFeatures.map((item) => (
              <li key={item.title}>
                <h3 className="text-lg font-medium tracking-tight">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-border bg-[linear-gradient(180deg,hsl(220_30%_98%),hsl(0_0%_100%))] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Share and present creative assets beautifully and securely.
          </h2>
          <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">
                Collaborate better with FrameDeck
              </h3>
              <p className="mt-3 text-muted-foreground">{active.body}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {collabTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                      activeTab === tab.id
                        ? "bg-foreground text-background"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl border border-border bg-background shadow-[0_24px_80px_-40px_rgba(15,23,42,0.45)]">
              <Image
                src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80"
                alt="Camera and lens on a studio table"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Share with one URL
            </h2>
            <p className="mt-4 text-muted-foreground">
              Send as many files as you need with a single link. Guests don’t
              need an account to view your share.
            </p>
            <Button asChild className="mt-8" variant="outline">
              <Link href="/showcase">See share previews</Link>
            </Button>
          </div>
          <div className="rounded-2xl border border-border bg-secondary/60 p-6 sm:p-8">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Share link
            </p>
            <p className="mt-3 break-all font-mono text-sm text-foreground">
              framedeck.app/s/spring-campaign-selects
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="aspect-square overflow-hidden rounded-lg bg-background"
                >
                  <Image
                    src={`https://images.unsplash.com/photo-${
                      n === 1
                        ? "1506905925346-21bda4d32df4"
                        : n === 2
                          ? "1469474968028-56623f02e42e"
                          : "1470071459604-3b5ec3a7fe05"
                    }?auto=format&fit=crop&w=400&q=70`}
                    alt=""
                    width={200}
                    height={200}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Make it yours
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Customize share themes, colors, and logo so clients recognize your
            brand the moment they open the link.
          </p>
          <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {shareExtras.map((item) => (
              <li key={item.title}>
                <h3 className="text-lg font-medium tracking-tight">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-border bg-secondary/40 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Private and secure.
          </h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">
            Industry best practices for protecting client work. Password shares,
            controlled downloads, and careful access — so deliveries stay
            professional.
          </p>
        </div>
      </section>

      <section className="border-b border-border py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
          <div className="mt-10 divide-y divide-border">
            {faqs.map((faq) => (
              <details key={faq.q} className="group py-5">
                <summary className="cursor-pointer list-none text-lg font-medium tracking-tight marker:content-none [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {faq.q}
                    <span className="text-muted-foreground transition group-open:rotate-45">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ReadyCta />
    </main>
  );
}

function HeroVisual() {
  return (
    <div className="relative aspect-square sm:aspect-[5/4]">
      <motion.div
        className="absolute left-[8%] top-[12%] z-10 w-[42%] overflow-hidden rounded-xl border border-border bg-background shadow-lg"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="aspect-[4/3] relative">
          <Image
            src="https://images.unsplash.com/photo-1493863641943-9b68992a8d07?auto=format&fit=crop&w=600&q=75"
            alt=""
            fill
            className="object-cover"
            sizes="200px"
            priority
          />
        </div>
        <div className="px-3 py-2 text-xs font-medium">selects-01.jpg</div>
      </motion.div>

      <motion.div
        className="absolute bottom-[10%] right-[4%] z-20 w-[58%] overflow-hidden rounded-xl border border-border bg-background shadow-xl"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
      >
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <span className="size-2 rounded-full bg-red-400" />
          <span className="size-2 rounded-full bg-amber-400" />
          <span className="size-2 rounded-full bg-emerald-400" />
          <span className="ml-2 text-[11px] text-muted-foreground">Gallery</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 p-2">
          {[
            "1500530855697-b586d89ba3ee",
            "1516035069371-29a1b244cc32",
            "1470071459604-3b5ec3a7fe05",
            "1469474968028-56623f02e42e",
          ].map((id) => (
            <div key={id} className="relative aspect-square overflow-hidden rounded-md">
              <Image
                src={`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=300&q=70`}
                alt=""
                fill
                className="object-cover"
                sizes="120px"
              />
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="absolute right-[8%] top-[6%] z-30 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium shadow-md"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
      >
        campaign.psd
      </motion.div>
      <motion.div
        className="absolute bottom-[38%] left-[2%] z-30 rounded-lg border border-border bg-primary px-3 py-2 text-xs font-medium text-primary-foreground shadow-md"
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
      >
        RAWs
      </motion.div>
    </div>
  );
}
