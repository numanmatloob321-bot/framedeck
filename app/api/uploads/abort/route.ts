import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { abortMultipartUpload, deleteObject } from "@/lib/r2";

const schema = z.object({
  assetId: z.string().min(1),
  uploadId: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const asset = await db.asset.findFirst({
    where: {
      id: parsed.data.assetId,
      gallery: { userId: session.user.id },
    },
  });

  if (!asset) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  try {
    await abortMultipartUpload(asset.r2Key, parsed.data.uploadId);
  } catch {
    // ignore abort errors
  }

  await deleteObject(asset.r2Key).catch(() => undefined);
  await db.asset.delete({ where: { id: asset.id } });

  return NextResponse.json({ ok: true });
}
