import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Activity,
  ArrowLeft,
} from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { UserMenu } from "@/components/dashboard/user-menu";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/activity", label: "Activity", icon: Activity },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-60 shrink-0 border-r border-border/60 md:flex md:flex-col">
        <div className="flex h-14 items-center gap-2 px-5">
          <Link href="/admin" className="font-semibold tracking-tight">
            FrameDeck
          </Link>
          <Badge variant="secondary" className="text-[10px]">
            Admin
          </Badge>
        </div>
        <Separator />
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-border/60 p-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to app
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border/60 px-4 md:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <Link href="/admin" className="font-semibold tracking-tight">
              FrameDeck
            </Link>
            <Badge variant="secondary" className="text-[10px]">
              Admin
            </Badge>
          </div>
          <div className="ml-auto">
            <UserMenu
              name={admin.name}
              email={admin.email}
              planTier={String(admin.planTier)}
              role={admin.role}
            />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
