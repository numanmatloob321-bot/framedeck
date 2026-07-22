import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, ReadyCta } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "About",
  description: "Learn why FrameDeck exists and where we’re headed.",
};

export default function AboutPage() {
  return (
    <>
      <PageShell
        title="About"
        description="FrameDeck started from frustration with clunky media delivery tools."
      >
        <p>
          Creative work deserves a calm place to live — not a maze of Dropbox
          folders, WeTransfer links, and email threads. FrameDeck brings upload,
          galleries, and client shares into one workflow.
        </p>
        <p>
          Clients need a simple way to review work and give feedback. Complex
          file exchange only creates delays. FrameDeck keeps everything on one
          share link so you can focus on making, not managing.
        </p>
        <h2 className="pt-4 text-2xl font-semibold tracking-tight text-foreground">
          Our vision
        </h2>
        <p>
          We’re building the creative command center for photographers,
          videographers, and agencies — organize media, present it beautifully,
          and collect approvals without friction.
        </p>
        <p>
          Have a feature idea?{" "}
          <Link href="/contact" className="text-foreground underline underline-offset-4">
            Tell us
          </Link>
          .
        </p>
      </PageShell>
      <ReadyCta />
    </>
  );
}
