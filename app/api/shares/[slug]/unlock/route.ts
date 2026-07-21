import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const schema = z.object({
  password: z.string().min(1),
});

export async function POST(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const share = await db.share.findUnique({ where: { slug: params.slug } });
  if (!share?.passwordHash) {
    return NextResponse.json({ error: "Not password protected" }, { status: 400 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const ok = await bcrypt.compare(parsed.data.password, share.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  cookies().set(`share_auth_${share.id}`, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: `/s/${share.slug}`,
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({ ok: true });
}
