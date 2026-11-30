import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeAdminApi, authorizeApi } from "@/lib/auth";
import {
  errorResponse,
  isNonEmptyString,
  isOptionalString,
  isRecord,
  isUniqueConstraintError,
  parseDate,
} from "@/lib/api-helpers";

export async function GET() {
  const { response } = await authorizeApi();
  if (response) return response;
  const teachers = await prisma.teacher.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: teachers });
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
    const hireDate = parseDate(body.hireDate);
    if (
      hireDate === null ||
      (body.status !== undefined &&
        body.status !== "ACTIVE" &&
        body.status !== "INACTIVE")
    )
      return errorResponse("Invalid hireDate or status", 400);
    const teacher = await prisma.teacher.create({
      data: {
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        email: body.email.trim(),
        phone: body.phone as string | undefined,
        subject: body.subject.trim(),
        hireDate,
        status: body.status,
        userId: body.userId as string | undefined,
      },
    });
    return NextResponse.json({ data: teacher }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Teacher email or userId already exists", 409);
    return errorResponse("Invalid request body", 400);
  }
}
