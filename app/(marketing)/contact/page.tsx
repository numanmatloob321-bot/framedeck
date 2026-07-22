import type { Metadata } from "next";
import { PageShell, ReadyCta } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact the FrameDeck team.",
};

export default function ContactPage() {
  return (
    <>
      <PageShell
        title="Contact us"
        description="Sales, partnerships, press, and general questions."
      >
        <p>
          General & support:{" "}
          <a
            href="mailto:hello@framedeck.app"
            className="text-foreground underline underline-offset-4"
          >
            hello@framedeck.app
          </a>
        </p>
        <p>
          Support:{" "}
          <a
            href="mailto:support@framedeck.app"
            className="text-foreground underline underline-offset-4"
          >
            support@framedeck.app
          </a>
        </p>
        <p>
          Affiliates & partnerships: include “Affiliate” or “Partner” in the
          subject line so we can route it quickly.
        </p>
      </PageShell>
      <ReadyCta />
    </>
  );
}
