import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { UserMenu } from "@/components/dashboard/user-menu";
import { CommandPalette } from "@/components/dashboard/command-palette";
import { OnboardingTour } from "@/components/dashboard/onboarding-tour";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { MobileNav } from "@/components/dashboard/mobile-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) redirect("/sign-in");

  const [galleries, assetCount, shareCount, assetsForSearch, allTagged] =
    await Promise.all([
      db.gallery.findMany({
        where: { userId: user.id, parentId: null },
        select: {
          id: true,
          name: true,
          _count: { select: { assets: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 40,
      }),
      db.asset.count({ where: { gallery: { userId: user.id } } }),
      db.share.count({ where: { userId: user.id } }),
      db.asset.findMany({
        where: { gallery: { userId: user.id } },
        select: { id: true, filename: true, galleryId: true, tags: true },
        take: 50,
        orderBy: { createdAt: "desc" },
      }),
      db.asset.findMany({
        where: { gallery: { userId: user.id } },
        select: { tags: true },
      }),
    ]);

  const tagSet = new Set<string>();
  for (const asset of allTagged) {
    for (const tag of asset.tags) tagSet.add(tag);
  }

  const allGalleries = await db.gallery.findMany({
    where: { userId: user.id },
    select: { id: true, name: true },
  });

  const searchItems = [
    ...allGalleries.map((g) => ({
      id: `g-${g.id}`,
      label: g.name,
      href: `/dashboard/galleries/${g.id}`,
      group: "Galleries",
    })),
    ...assetsForSearch.map((a) => ({
      id: `a-${a.id}`,
      label: a.filename,
      href: `/dashboard/galleries/${a.galleryId}`,
      group: "Assets",
    })),
  ];

  const sidebarProps = {
    counts: {
      all: assetCount,
      galleries: galleries.length,
      shares: shareCount,
      tags: tagSet.size,
      uncategorized: 0,
    },
    galleries: galleries.map((g) => ({
      id: g.id,
      name: g.name,
      assetCount: g._count.assets,
    })),
    storageUsed: user.storageUsed,
    storageLimit: user.storageLimit,
    isAdmin: user.role === "ADMIN",
  };

  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden md:block">
        <DashboardSidebar {...sidebarProps} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border/60 px-4 md:px-6">
          <div className="flex items-center gap-2">
            <MobileNav {...sidebarProps} />
            <Link
              href="/dashboard"
              className="font-semibold tracking-tight md:hidden"
            >
              FrameDeck
            </Link>
          </div>
          <p className="hidden text-xs text-muted-foreground md:block">
            Press ⌘K to search
          </p>
          <div className="ml-auto">
            <UserMenu
              name={user.name}
              email={user.email}
              planTier={user.planTier}
              role={user.role}
            />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
      <CommandPalette items={searchItems} />
      <OnboardingTour />
    </div>
  );
}
