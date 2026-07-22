import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageShell, ReadyCta } from "@/components/marketing/page-shell";

type Tool = {
  title: string;
  description: string;
  body: string;
  steps: string[];
};

export function ToolPage({ tool }: { tool: Tool }) {
  return (
    <>
      <PageShell title={tool.title} description={tool.description}>
        <p>{tool.body}</p>
        <h2 className="pt-2 text-xl font-semibold tracking-tight text-foreground">
          How it works
        </h2>
        <ol className="list-decimal space-y-2 pl-5">
          {tool.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p>
          Prefer full gallery delivery with approvals and branding?{" "}
          <Link href="/sign-up" className="text-foreground underline underline-offset-4">
            Start FrameDeck free
          </Link>
          .
        </p>
        <Button asChild className="mt-2">
          <Link href="/sign-up">Open FrameDeck</Link>
        </Button>
      </PageShell>
      <ReadyCta />
    </>
  );
}

export function toolMetadata(tool: Pick<Tool, "title" | "description">): Metadata {
  return {
    title: tool.title,
    description: tool.description,
  };
}
