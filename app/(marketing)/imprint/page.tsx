import type { Metadata } from "next";
import { PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Imprint",
  description: "FrameDeck legal imprint.",
};

export default function ImprintPage() {
  return (
    <PageShell title="Imprint" description="Legal information for FrameDeck.">
      <p>
        <strong className="text-foreground">FrameDeck</strong>
        <br />
        Client media sharing for creatives
      </p>
      <p>
        Contact:{" "}
        <a
          href="mailto:hello@framedeck.app"
          className="text-foreground underline underline-offset-4"
        >
          hello@framedeck.app
        </a>
      </p>
      <p>
        This imprint page is a placeholder for your registered business details
        (company name, address, and registration number). Replace with your
        legal entity information before public launch.
      </p>
    </PageShell>
  );
}
