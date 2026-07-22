import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ReadyCta } from "@/components/marketing/page-shell";

const PAGES: Record<
  string,
  { title: string; competitor: string; body: string; points: string[] }
> = {
  pixieset: {
    title: "FrameDeck vs Pixieset",
    competitor: "Pixieset",
    body: "FrameDeck focuses on fast client approvals, lean pricing, and modern share links without the extra storefront complexity.",
    points: [
      "Proofing and approvals without storefront overhead",
      "Transparent Free / Pro / Premium storage plans",
      "Branded shares clients open with no login",
    ],
  },
  framebird: {
    title: "FrameDeck vs Framebird",
    competitor: "Framebird",
    body: "Get the Framebird-style proofing workflow with resumable uploads, nested galleries, and clear storage plans.",
    points: [
      "Galleries → branded share → approve / comment / download",
      "Nested galleries and tags for messy shoots",
      "Simple pricing that scales with your storage needs",
    ],
  },
  picflow: {
    title: "FrameDeck vs Picflow",
    competitor: "Picflow",
    body: "Share branded galleries for feedback and downloads with a simpler creative-first dashboard.",
    points: [
      "Client review without forcing an account",
      "Download controls and password shares",
      "Dashboard built around galleries and shares",
    ],
  },
  shootproof: {
    title: "FrameDeck vs Shootproof",
    competitor: "Shootproof",
    body: "A lighter alternative when you want client galleries and approvals without a heavy studio suite.",
    points: [
      "Faster path from upload to share link",
      "Modern share experience for approvals",
      "Plans that start free and grow with storage",
    ],
  },
  picdrop: {
    title: "FrameDeck vs PicDrop",
    competitor: "PicDrop",
    body: "Deliver selects and collect feedback with branded FrameDeck shares built for creative teams.",
    points: [
      "Nested galleries for project structure",
      "Comments and approvals on the share",
      "Custom branding on Pro and Premium",
    ],
  },
  smugmug: {
    title: "FrameDeck vs SmugMug",
    competitor: "SmugMug",
    body: "Choose FrameDeck when you need client proofing and delivery more than a public portfolio marketplace.",
    points: [
      "Proofing-first shares instead of storefronts",
      "Guest access with no client signup",
      "Straightforward storage-based pricing",
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(PAGES).map((slug) => ({ slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const page = PAGES[params.slug];
  if (!page) return {};
  return {
    title: page.title,
    description: page.body,
  };
}

export default function VersusPage({ params }: { params: { slug: string } }) {
  const page = PAGES[params.slug];
  if (!page) notFound();

  return (
    <>
      <main className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
        <p className="text-sm font-medium text-primary">Comparison</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          FrameDeck vs {page.competitor}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">{page.body}</p>
        <ul className="mt-8 space-y-3 text-muted-foreground">
          {page.points.map((point) => (
            <li key={point} className="flex gap-2">
              <span className="text-primary">•</span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <Button asChild className="mt-10" size="lg">
          <Link href="/sign-up">Try FrameDeck free</Link>
        </Button>
      </main>
      <ReadyCta />
    </>
  );
}
