import { NextResponse } from "next/server";
import { createSession, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isNonEmptyString, isRecord } from "@/lib/api-helpers";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (
    !isRecord(body) ||
    !isNonEmptyString(body.email) ||
    !isNonEmptyString(body.password)
  )
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 },
    );

  const user = await prisma.user.findUnique({
    where: { email: body.email.trim().toLowerCase() },
  });
  if (
    !user ||
    user.status !== "ACTIVE" ||
    !user.passwordHash ||
    !(await verifyPassword(body.password, user.passwordHash))
  )
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 },
    );

  await createSession(user.id, body.remember === true);
  return NextResponse.json({
    data: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}
