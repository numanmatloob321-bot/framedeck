import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, ReadyCta } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Help",
  description: "Guides and answers for getting started with FrameDeck.",
};

const topics = [
  {
    title: "Getting started",
    body: "Create an account, make your first gallery, and upload media from the Upload tab.",
  },
  {
    title: "Sharing with clients",
    body: "Open a gallery, create a share, copy the URL, and send it. Guests don’t need an account.",
  },
  {
    title: "Approvals & comments",
    body: "Clients can approve favorites and leave comments on frames so feedback stays attached to the work.",
  },
  {
    title: "Billing & plans",
    body: "Start free. Upgrade to Pro or Premium from Billing when you need more storage or branding.",
  },
];

export default function HelpPage() {
  return (
    <>
      <PageShell
        title="Help"
        description="Quick answers to common FrameDeck workflows."
      >
        <div className="space-y-8">
          {topics.map((topic) => (
            <div key={topic.title}>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                {topic.title}
              </h2>
              <p className="mt-2">{topic.body}</p>
            </div>
          ))}
        </div>
        <p>
          Still stuck?{" "}
          <Link href="/support" className="text-foreground underline underline-offset-4">
            Contact support
          </Link>{" "}
          or email{" "}
          <a
            href="mailto:support@framedeck.app"
            className="text-foreground underline underline-offset-4"
          >
            support@framedeck.app
          </a>
          .
        </p>
      </PageShell>
      <ReadyCta />
    </>
  );
}
