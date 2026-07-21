import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { BrandingForm } from "@/components/settings/branding-form";

export const metadata: Metadata = {
  title: "Branding",
};

export default async function BrandingPage() {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-serif text-3xl tracking-tight">Branding</h1>
        <p className="mt-1 text-muted-foreground">
          Shown on client share pages for Pro and Premium plans.
        </p>
      </div>
      <BrandingForm
        initialColor={user.brandColor || "#fafafa"}
        initialLogo={user.brandLogo}
        ownerName={user.name}
      />
    </div>
  );
}
