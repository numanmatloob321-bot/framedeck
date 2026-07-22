import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ReadyCta } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Showcase",
  description: "Example FrameDeck share experiences for client galleries.",
};

const previews = [
  {
    title: "Wedding selects",
    body: "Soft grid, approvals on, downloads off until finals.",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Commercial campaign",
    body: "Branded theme with password protection for agency reviews.",
    image:
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Real estate delivery",
    body: "Fast browsing and hero-shot favorites for listing agents.",
    image:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80",
  },
];

export default function ShowcasePage() {
  return (
    <>
      <main className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Showcase
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Share previews that feel like your brand — clean galleries clients
          actually enjoy reviewing.
        </p>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {previews.map((preview) => (
            <article key={preview.title}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary">
                <Image
                  src={preview.image}
                  alt={preview.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
              </div>
              <h2 className="mt-4 text-lg font-semibold tracking-tight">
                {preview.title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{preview.body}</p>
            </article>
          ))}
        </div>
        <Button asChild className="mt-12" size="lg">
          <Link href="/sign-up">Create your first share</Link>
        </Button>
      </main>
      <ReadyCta />
    </>
  );
}
