import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authorizeAdminApi } from "@/lib/auth";
import {
  errorResponse,
  isNonEmptyString,
  isOptionalString,
  isRecord,
  isUniqueConstraintError,
} from "@/lib/api-helpers";

export async function GET() {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const admins = await prisma.admin.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: admins });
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
      !isOptionalString(body.phone) ||
      !isOptionalString(body.userId) ||
      (body.role !== undefined && !isNonEmptyString(body.role))
    )
      return errorResponse("firstName, lastName, and email are required", 400);
    if (
      body.status !== undefined &&
      body.status !== "ACTIVE" &&
      body.status !== "INACTIVE"
    )
      return errorResponse("status must be ACTIVE or INACTIVE", 400);
    const admin = await prisma.admin.create({
      data: {
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        email: body.email.trim(),
        phone: body.phone as string | undefined,
        role: body.role?.trim(),
        status: body.status,
        userId: body.userId as string | undefined,
      },
    });
    return NextResponse.json({ data: admin }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Admin email or userId already exists", 409);
    return errorResponse("Invalid request body", 400);
  }
}
