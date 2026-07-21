"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { logActivity } from "@/lib/activity";

const setRoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["USER", "ADMIN"]),
});

export async function setUserRole(input: z.infer<typeof setRoleSchema>) {
  const admin = await requireAdmin();
  const parsed = setRoleSchema.safeParse(input);

  if (!parsed.success) {
    return { error: "Invalid input" };
  }

  if (parsed.data.userId === admin.id && parsed.data.role !== "ADMIN") {
    return { error: "You cannot remove your own admin role" };
  }

  const target = await db.user.findUnique({
    where: { id: parsed.data.userId },
    select: { id: true, email: true, role: true },
  });

  if (!target) {
    return { error: "User not found" };
  }

  if (target.role === parsed.data.role) {
    return { success: true };
  }

  await db.user.update({
    where: { id: target.id },
    data: { role: parsed.data.role },
  });

  await logActivity({
    userId: admin.id,
    type: "ADMIN_ROLE_CHANGED",
    message: `${admin.email} set ${target.email} to ${parsed.data.role}`,
    meta: {
      targetUserId: target.id,
      previousRole: target.role,
      nextRole: parsed.data.role,
    },
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { success: true };
}
