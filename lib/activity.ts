import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export async function logActivity(input: {
  userId?: string | null;
  type: string;
  message: string;
  meta?: Prisma.InputJsonValue;
}) {
  try {
    await db.activityEvent.create({
      data: {
        userId: input.userId ?? null,
        type: input.type,
        message: input.message,
        meta: input.meta,
      },
    });
  } catch (error) {
    console.error("Failed to log activity:", error);
  }
}
