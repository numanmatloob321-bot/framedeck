import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, ReadyCta } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Affiliate program",
  description: "Earn by recommending FrameDeck to creative professionals.",
};

export default function AffiliatePage() {
  return (
    <>
      <PageShell
        title="Affiliate program"
        description="Share FrameDeck with your audience and earn when creators upgrade."
      >
        <p>
          If you write for photographers, run a creative community, or teach
          workflows, our affiliate program is a simple way to recommend tools
          you actually use.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Unique referral link for tracking</li>
          <li>Commission on paid Pro and Premium upgrades</li>
          <li>Assets and copy you can reuse</li>
        </ul>
        <p>
          Interested?{" "}
          <Link href="/contact" className="text-foreground underline underline-offset-4">
            Contact us
          </Link>{" "}
          with “Affiliate” in the subject and we’ll get you set up.
        </p>
      </PageShell>
      <ReadyCta />
    </>
  );
}
