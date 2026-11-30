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

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { response } = await authorizeApi();
  if (response) return response;
  const { id } = await params;
  const teacher = await prisma.teacher.findUnique({ where: { id } });
  return teacher
    ? NextResponse.json({ data: teacher })
    : errorResponse("Teacher not found", 404);
}

export async function PATCH(request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { id } = await params;
  try {
    const body = await request.json();
    if (
      !isRecord(body) ||
      (body.firstName !== undefined && !isNonEmptyString(body.firstName)) ||
      (body.lastName !== undefined && !isNonEmptyString(body.lastName)) ||
      (body.email !== undefined && !isNonEmptyString(body.email)) ||
      (body.subject !== undefined && !isNonEmptyString(body.subject)) ||
      !isOptionalString(body.phone) ||
      !isOptionalString(body.userId)
    )
      return errorResponse("Invalid teacher fields", 400);
    const hireDate = parseDate(body.hireDate);
    if (
      hireDate === null ||
      (body.status !== undefined &&
        body.status !== "ACTIVE" &&
        body.status !== "INACTIVE")
    )
      return errorResponse("Invalid hireDate or status", 400);
    const teacher = await prisma.teacher.update({
      where: { id },
      data: {
        firstName: body.firstName?.trim(),
        lastName: body.lastName?.trim(),
        email: body.email?.trim(),
        phone: body.phone as string | null | undefined,
        subject: body.subject?.trim(),
        hireDate,
        status: body.status,
        userId: body.userId as string | null | undefined,
      },
    });
    return NextResponse.json({ data: teacher });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Teacher email or userId already exists", 409);
    return errorResponse("Teacher not found or invalid request body", 400);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { id } = await params;
  try {
    await prisma.teacher.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch {
    return errorResponse("Teacher not found", 404);
  }
}
