import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeAdminApi, authorizeApi } from "@/lib/auth";
import {
  errorResponse,
  isNonEmptyString,
  isOptionalString,
  isRecord,
  isUniqueConstraintError,
} from "@/lib/api-helpers";

export async function GET() {
  const { response } = await authorizeApi();
  if (response) return response;
  const tutors = await prisma.tutor.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: tutors });
}

export async function POST(request: Request) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  try {
    const body = await request.json();
    if (
      !isRecord(body) ||
      !isNonEmptyString(body.firstName) ||
      !isNonEmptyString(body.lastName) ||
      !isNonEmptyString(body.email) ||
      !isNonEmptyString(body.subject) ||
      !isOptionalString(body.phone) ||
      !isOptionalString(body.userId)
    )
      return errorResponse(
        "firstName, lastName, email, and subject are required",
        400,
      );
    if (
      body.status !== undefined &&
      body.status !== "ACTIVE" &&
      body.status !== "INACTIVE"
    )
      return errorResponse("status must be ACTIVE or INACTIVE", 400);
    const tutor = await prisma.tutor.create({
      data: {
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        email: body.email.trim(),
        phone: body.phone as string | undefined,
        subject: body.subject.trim(),
        status: body.status,
        userId: body.userId as string | undefined,
      },
    });
    return NextResponse.json({ data: tutor }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Tutor email or userId already exists", 409);
    return errorResponse("Invalid request body", 400);
  }
}
