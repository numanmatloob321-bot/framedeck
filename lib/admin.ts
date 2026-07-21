import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in");
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      planTier: true,
    },
  });

  if (!user || user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return user;
}

export function isAdminEmail(email: string) {
  const list = process.env.ADMIN_EMAILS?.split(",") ?? [];
  return list.map((e) => e.trim().toLowerCase()).includes(email.toLowerCase());
}

export function isAdminRole(role?: UserRole | string | null) {
  return role === "ADMIN";
}
