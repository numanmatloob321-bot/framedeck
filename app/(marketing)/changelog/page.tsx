import type { Metadata } from "next";
import { PageShell, ReadyCta } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Changelog",
  description: "What’s new in FrameDeck.",
};

const entries = [
  {
    date: "Jul 2026",
    title: "Marketing site refresh",
    body: "New homepage, pricing, and documentation pages inspired by a cleaner creative SaaS experience.",
  },
  {
    date: "Jun 2026",
    title: "Gallery upload UX",
    body: "Clearer empty states and Upload tab CTA so new galleries are easier to fill.",
  },
  {
    date: "May 2026",
    title: "Shares & approvals",
    body: "Client share links with comments, approvals, and download controls.",
  },
];

export default function ChangelogPage() {
  return (
    <>
      <PageShell
        title="Changelog"
        description="Product updates and improvements as FrameDeck grows."
      >
        <div className="space-y-8">
          {entries.map((entry) => (
            <article key={entry.title}>
              <p className="text-xs font-medium uppercase tracking-wider text-primary">
                {entry.date}
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                {entry.title}
              </h2>
              <p className="mt-2">{entry.body}</p>
            </article>
          ))}
        </div>
      </PageShell>
      <ReadyCta />
    </>
  );
}
