import type { Metadata } from "next";
import { PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Privacy",
  description: "FrameDeck privacy policy.",
};

export default function PrivacyPage() {
  return (
    <PageShell
      title="Privacy"
      description="How FrameDeck handles account and media data."
    >
      <p>
        We collect account information you provide (name, email) and media you
        upload to deliver the service. Share links may be accessed by people you
        send them to.
      </p>
      <p>
        We use processors for hosting, storage, email, and payments solely to
        operate FrameDeck. We do not sell your personal data.
      </p>
      <p>
        You can request account deletion by contacting{" "}
        <a
          href="mailto:support@framedeck.app"
          className="text-foreground underline underline-offset-4"
        >
          support@framedeck.app
        </a>
        . This policy may be updated as the product evolves; material changes
        will be reflected on this page.
      </p>
      <p className="text-sm">Last updated: July 22, 2026</p>
    </PageShell>
  );
}
