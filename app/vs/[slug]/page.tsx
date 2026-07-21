import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";

const PAGES: Record<
  string,
  { title: string; competitor: string; body: string }
> = {
  pixieset: {
    title: "FrameDeck vs Pixieset",
    competitor: "Pixieset",
    body: "FrameDeck focuses on fast client approvals, lean pricing, and modern share links without the extra storefront complexity.",
  },
  framebird: {
    title: "FrameDeck vs Framebird",
    competitor: "Framebird",
    body: "Get the Framebird-style proofing workflow with resumable uploads, nested galleries, and transparent storage plans.",
  },
  picflow: {
    title: "FrameDeck vs Picflow",
    competitor: "Picflow",
    body: "Share branded galleries for feedback and downloads with a simpler creative-first dashboard.",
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
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-24">
      <p className="font-serif text-5xl tracking-tight">FrameDeck</p>
      <h1 className="mt-6 text-3xl font-medium tracking-tight">
        FrameDeck vs {page.competitor}
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">{page.body}</p>
      <Button asChild className="mt-8" size="lg">
        <Link href="/sign-up">Try FrameDeck free</Link>
      </Button>
    </main>
  );
}
