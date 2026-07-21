import type { PlanTier } from "@prisma/client";

export const PLAN_LIMITS: Record<
  PlanTier,
  {
    storageLimit: bigint;
    maxGalleries: number | null;
    passwordProtection: boolean;
    branding: boolean;
    shareExpiry: boolean;
    label: string;
    priceMonthly: number | null;
  }
> = {
  FREE: {
    storageLimit: BigInt(2 * 1024 ** 3),
    maxGalleries: 3,
    passwordProtection: false,
    branding: false,
    shareExpiry: false,
    label: "Free",
    priceMonthly: 0,
  },
  PRO: {
    storageLimit: BigInt(500 * 1024 ** 3),
    maxGalleries: null,
    passwordProtection: true,
    branding: true,
    shareExpiry: false,
    label: "Pro",
    priceMonthly: 10,
  },
  PREMIUM: {
    storageLimit: BigInt(1024 ** 4),
    maxGalleries: null,
    passwordProtection: true,
    branding: true,
    shareExpiry: true,
    label: "Premium",
    priceMonthly: 19,
  },
  LIFETIME: {
    storageLimit: BigInt(1024 ** 4),
    maxGalleries: null,
    passwordProtection: true,
    branding: true,
    shareExpiry: true,
    label: "Lifetime",
    priceMonthly: null,
  },
};

export const MAX_FILE_BYTES = 5 * 1024 ** 3; // 5GB

export const ACCEPTED_MIME = [
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "image/webp",
  "image/tiff",
  "image/x-adobe-dng",
  "image/x-canon-cr2",
  "image/x-nikon-nef",
  "video/mp4",
  "video/quicktime",
  "video/x-m4v",
  "application/pdf",
  "image/vnd.adobe.photoshop",
  "application/octet-stream",
];

export function planFromStripePrice(priceId: string | null | undefined): PlanTier | null {
  if (!priceId) return null;
  if (priceId === process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO) return "PRO";
  if (priceId === process.env.NEXT_PUBLIC_STRIPE_PRICE_PREMIUM) return "PREMIUM";
  return null;
}
