import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PageShell({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 text-lg text-muted-foreground">{description}</p>
      ) : null}
      <div className="mt-10 space-y-6 text-base leading-relaxed text-muted-foreground">
        {children}
      </div>
    </main>
  );
}

export function ReadyCta({
  title = "Ready to get started?",
  body = "Join FrameDeck now, upload, create, and share stunning galleries effortlessly. Free, fast, and built for creatives.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="border-t border-border bg-secondary/50 py-20">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">{body}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/sign-up">Start for free</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/pricing">Pricing</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
