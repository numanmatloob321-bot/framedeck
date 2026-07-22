import type { Metadata } from "next";
import { PageShell, ReadyCta } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Support",
  description: "Get help with FrameDeck accounts, shares, and billing.",
};

export default function SupportPage() {
  return (
    <>
      <PageShell
        title="Support"
        description="We’re here when something blocks a delivery."
      >
        <p>
          Email{" "}
          <a
            href="mailto:support@framedeck.app"
            className="text-foreground underline underline-offset-4"
          >
            support@framedeck.app
          </a>{" "}
          with your account email and a short description of the issue. Include
          screenshots when you can.
        </p>
        <p>
          Typical response time is within one business day. Premium subscribers
          get priority handling for billing and share access problems.
        </p>
        <h2 className="pt-2 text-xl font-semibold tracking-tight text-foreground">
          Before you write
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Check Help for gallery, share, and billing basics</li>
          <li>Confirm you’re signed into the correct account</li>
          <li>Note the share URL if clients can’t open a link</li>
        </ul>
      </PageShell>
      <ReadyCta />
    </>
  );
}
