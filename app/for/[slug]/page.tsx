import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";

const PAGES: Record<
  string,
  { title: string; headline: string; body: string }
> = {
  "wedding-photographers": {
    title: "FrameDeck for Wedding Photographers",
    headline: "Client galleries built for wedding deliveries",
    body: "Share proofs, collect approvals, and deliver finals without chasing email threads.",
  },
  "real-estate-photographers": {
    title: "FrameDeck for Real Estate Photographers",
    headline: "Fast listings, faster approvals",
    body: "Send agents a branded gallery link. They favorite hero shots and download what they need.",
  },
  videographers: {
    title: "FrameDeck for Videographers",
    headline: "Review cuts with clients, not Dropbox chaos",
    body: "Upload selects and drafts. Clients comment and approve before you export finals.",
  },
  "marketing-agencies": {
    title: "FrameDeck for Marketing Agencies",
    headline: "Asset approval that keeps campaigns moving",
    body: "Organize shoots by campaign, share for feedback, and keep brand-safe downloads in one place.",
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

export default function ForAudiencePage({
  params,
}: {
  params: { slug: string };
}) {
  const page = PAGES[params.slug];
  if (!page) notFound();

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-24">
      <p className="font-serif text-5xl tracking-tight">FrameDeck</p>
      <h1 className="mt-6 text-3xl font-medium tracking-tight">{page.headline}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{page.body}</p>
      <Button asChild className="mt-8" size="lg">
        <Link href="/sign-up">Sign up free</Link>
      </Button>
    </main>
  );
}
