import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  const name = process.env.INITIAL_ADMIN_NAME?.trim() || "School Administrator";

  if (!email || !password || password.length < 12) {
    throw new Error(
      "Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD (at least 12 characters) before seeding.",
    );
  }

  const nameParts = name.split(/\s+/);
  const firstName = nameParts[0] || "School";
  const lastName = nameParts.slice(1).join(" ") || "Administrator";
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: "ADMIN", status: "ACTIVE" },
    create: { email, name, passwordHash, role: "ADMIN" },
  });

  await prisma.admin.upsert({
    where: { email },
    update: { firstName, lastName, userId: user.id, status: "ACTIVE" },
    create: { email, firstName, lastName, userId: user.id },
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
