import type { Metadata } from "next";
import { PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Terms",
  description: "FrameDeck terms of service.",
};

export default function TermsPage() {
  return (
    <PageShell
      title="Terms"
      description="The rules for using FrameDeck."
    >
      <p>
        By creating an account you agree to use FrameDeck lawfully and only
        upload media you have rights to share. You are responsible for the
        content of your galleries and share links.
      </p>
      <p>
        Paid plans renew until canceled. Storage limits apply per plan. We may
        suspend accounts that abuse the service, violate these terms, or put
        other users at risk.
      </p>
      <p>
        FrameDeck is provided as-is within commercially reasonable uptime. To
        the fullest extent permitted by law, liability is limited to fees paid
        in the prior three months.
      </p>
      <p className="text-sm">Last updated: July 22, 2026</p>
    </PageShell>
  );
}
