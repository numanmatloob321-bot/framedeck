import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, ReadyCta } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on client galleries, delivery workflows, and FrameDeck updates.",
};

const posts = [
  {
    slug: "client-gallery-checklist",
    title: "A simple client gallery checklist",
    excerpt:
      "What to include before you hit send — branding, download rules, and approval settings.",
  },
  {
    slug: "dropbox-vs-proofing",
    title: "Why Dropbox isn’t a proofing tool",
    excerpt:
      "Folders are great for storage. Client feedback needs something purpose-built.",
  },
  {
    slug: "branding-share-links",
    title: "Make share links feel like your studio",
    excerpt:
      "Logo, colors, and theme choices that help clients trust the delivery.",
  },
];

export default function BlogPage() {
  return (
    <>
      <PageShell
        title="Blog"
        description="Workflow tips and product notes for creative delivery."
      >
        <div className="space-y-8">
          {posts.map((post) => (
            <article key={post.slug} className="border-b border-border pb-8">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                {post.title}
              </h2>
              <p className="mt-2">{post.excerpt}</p>
              <p className="mt-3 text-sm text-muted-foreground">Coming soon</p>
            </article>
          ))}
        </div>
        <p>
          Want a topic covered?{" "}
          <Link href="/contact" className="text-foreground underline underline-offset-4">
            Suggest one
          </Link>
          .
        </p>
      </PageShell>
      <ReadyCta />
    </>
  );
}
