import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { isAdminEmail } from "@/lib/admin";
import { logActivity } from "@/lib/activity";
import { sendEmail, welcomeEmailHtml } from "@/lib/email";
import { signUpSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = signUpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await db.user.findUnique({ where: { email } });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const role = isAdminEmail(email) ? "ADMIN" : "USER";

    const user = await db.user.create({
      data: {
        email,
        name: parsed.data.name,
        passwordHash,
        role,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    await logActivity({
      userId: user.id,
      type: "USER_SIGNED_UP",
      message: `${user.name ?? user.email} created an account`,
      meta: { email: user.email, role: user.role },
    });

    await sendEmail({
      to: user.email,
      subject: "Welcome to FrameDeck",
      html: welcomeEmailHtml(user.name ?? "there"),
    }).catch(() => undefined);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Registration failed:", error);
    return NextResponse.json(
      { error: "Unable to create account" },
      { status: 500 }
    );
  }
}
