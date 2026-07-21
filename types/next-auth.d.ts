import { type DefaultSession } from "next-auth";
import type { PlanTier, UserRole } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      planTier: PlanTier | string;
      role: UserRole | string;
    } & DefaultSession["user"];
  }

  interface User {
    planTier?: PlanTier | string;
    role?: UserRole | string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    planTier?: string;
    role?: string;
  }
}
