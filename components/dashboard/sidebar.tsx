"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Inbox,
  FolderMinus,
  Folders,
  Share2,
  Bookmark,
  Search,
  Folder,
  Settings,
  CreditCard,
  HardDrive,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/format-count";
import { formatBytes } from "@/lib/format";
import { CreateGalleryDialog } from "@/components/gallery/create-gallery-dialog";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

type SidebarGallery = {
  id: string;
  name: string;
  assetCount: number;
};

type DashboardSidebarProps = {
  counts: {
    all: number;
    galleries: number;
    shares: number;
    tags: number;
    uncategorized: number;
  };
  galleries: SidebarGallery[];
  storageUsed: bigint | number;
  storageLimit: bigint | number;
  isAdmin?: boolean;
};

function NavButton({
  href,
  label,
  icon: Icon,
  count,
  active,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
        active
          ? "bg-secondary text-foreground"
          : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {typeof count === "number" ? (
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
          {formatCount(count)}
        </span>
      ) : null}
    </Link>
  );
}

export function DashboardSidebar({
  counts,
  galleries,
  storageUsed,
  storageLimit,
  isAdmin,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const used = Number(storageUsed);
  const limit = Number(storageLimit);
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border/60 bg-background">
      <div className="flex h-14 items-center px-4">
        <Link href="/dashboard" className="font-semibold tracking-tight">
          FrameDeck
        </Link>
      </div>
      <Separator />

      <ScrollArea className="flex-1 px-2 py-3">
        <div className="space-y-0.5">
          <NavButton
            href="/dashboard"
            label="Dashboard"
            icon={Home}
            active={pathname === "/dashboard"}
          />
          <NavButton
            href="/dashboard/all"
            label="All"
            icon={Inbox}
            count={counts.all}
            active={pathname === "/dashboard/all"}
          />
          <NavButton
            href="/dashboard/uncategorized"
            label="Uncategorized"
            icon={FolderMinus}
            count={counts.uncategorized}
            active={pathname === "/dashboard/uncategorized"}
          />
          <NavButton
            href="/dashboard/galleries"
            label="All Galleries"
            icon={Folders}
            count={counts.galleries}
            active={pathname === "/dashboard/galleries"}
          />
          <NavButton
            href="/dashboard/shares"
            label="Shares"
            icon={Share2}
            count={counts.shares}
            active={pathname === "/dashboard/shares"}
          />
          <NavButton
            href="/dashboard/tags"
            label="Tags"
            icon={Bookmark}
            count={counts.tags}
            active={pathname === "/dashboard/tags"}
          />
        </div>

        <div className="mt-4 space-y-0.5">
          <CreateGalleryDialog label="Create a Collection" variant="nav" />
          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new Event("framedeck:open-search"));
            }}
            className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">
              Filter Galleries & Collections
            </span>
          </button>
        </div>

        <div className="mt-5">
          <p className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Galleries
          </p>
          <div className="space-y-0.5">
            {galleries.length === 0 ? (
              <p className="px-2.5 py-2 text-xs text-muted-foreground">
                No galleries yet
              </p>
            ) : (
              galleries.map((gallery) => (
                <NavButton
                  key={gallery.id}
                  href={`/dashboard/galleries/${gallery.id}`}
                  label={gallery.name}
                  icon={Folder}
                  count={gallery.assetCount}
                  active={pathname === `/dashboard/galleries/${gallery.id}`}
                />
              ))
            )}
          </div>
        </div>

        <div className="mt-5 space-y-0.5 border-t border-border/60 pt-3">
          <NavButton
            href="/dashboard/settings"
            label="Settings"
            icon={Settings}
            active={pathname.startsWith("/dashboard/settings")}
          />
          <NavButton
            href="/dashboard/billing"
            label="Billing"
            icon={CreditCard}
            active={pathname === "/dashboard/billing"}
          />
          {isAdmin ? (
            <NavButton
              href="/admin"
              label="Admin"
              icon={Shield}
              active={pathname.startsWith("/admin")}
            />
          ) : null}
        </div>
      </ScrollArea>

      <div className="border-t border-border/60 p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <HardDrive className="h-3.5 w-3.5" />
          Storage
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-foreground/70"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          {formatBytes(storageUsed)} of {formatBytes(storageLimit)}
        </p>
      </div>
    </aside>
  );
}
