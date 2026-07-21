import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { enqueueZip } from "@/lib/queue";
import { getClientIp, rateLimitByIp } from "@/lib/rate-limit";

const schema = z.object({
  assetIds: z.array(z.string()).min(1),
  guestEmail: z.string().email(),
  guestName: z.string().max(80).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const ip = getClientIp(request);
  const limited = await rateLimitByIp(`zip:${ip}`, 5);
  if (!limited.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const share = await db.share.findUnique({ where: { slug: params.slug } });
  if (!share || !share.allowDownload) {
    return NextResponse.json({ error: "Downloads disabled" }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  await enqueueZip({
    shareId: share.id,
    assetIds: parsed.data.assetIds,
    guestEmail: parsed.data.guestEmail,
    guestName: parsed.data.guestName,
  });

  return NextResponse.json({
    ok: true,
    message: "Zip is being prepared. Check your email shortly.",
  });
}
