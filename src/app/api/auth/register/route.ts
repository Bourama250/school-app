import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { createSession, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isNonEmptyString, isRecord } from "@/lib/api-helpers";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (
      !isRecord(body) ||
      !isNonEmptyString(body.name) ||
      !isNonEmptyString(body.email) ||
      !isNonEmptyString(body.password) ||
      body.password.length < 8
    )
      return NextResponse.json(
        {
          error:
            "Name, valid email, and a password of at least 8 characters are required",
        },
        { status: 400 },
      );

    const email = body.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email))
      return NextResponse.json(
        { error: "Enter a valid email address" },
        { status: 400 },
      );

    const user = await prisma.user.create({
      data: {
        name: body.name.trim(),
        email,
        passwordHash: await hashPassword(body.password),
        role: Role.STUDENT,
      },
      select: { id: true, name: true, email: true, role: true },
    });
    await createSession(user.id);
    return NextResponse.json({ data: user }, { status: 201 });
  } catch (error) {
    console.error(error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    )
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 },
      );
    return NextResponse.json(
      { error: "Unable to create account" },
      { status: 400 },
    );
  }
}
