/**
 * Promote a user to ADMIN by email.
 *
 * Usage:
 *   pnpm admin:promote you@example.com
 */
import { PrismaClient } from "@prisma/client";

const email = process.argv[2]?.toLowerCase();

if (!email) {
  console.error("Usage: pnpm admin:promote <email>");
  process.exit(1);
}

const db = new PrismaClient();

async function main() {
  const user = await db.user.findUnique({ where: { email } });

  if (!user) {
    console.error(`No user found with email: ${email}`);
    process.exit(1);
  }

  if (user.role === "ADMIN") {
    console.log(`${email} is already an ADMIN`);
    return;
  }

  await db.user.update({
    where: { email },
    data: { role: "ADMIN" },
  });

  await db.activityEvent.create({
    data: {
      userId: user.id,
      type: "ADMIN_PROMOTED",
      message: `${email} was promoted to ADMIN via CLI`,
      meta: { email },
    },
  });

  console.log(`Promoted ${email} to ADMIN. Sign out and sign back in to refresh the session.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
