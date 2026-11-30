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
  const student = await prisma.student.findUnique({ where: { id } });
  return student
    ? NextResponse.json({ data: student })
    : errorResponse("Student not found", 404);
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
      (body.grade !== undefined && !isNonEmptyString(body.grade)) ||
      !isOptionalString(body.phone) ||
      !isOptionalString(body.userId) ||
      !isOptionalString(body.classId)
    )
      return errorResponse("Invalid student fields", 400);
    const enrollmentDate = parseDate(body.enrollmentDate);
    if (
      enrollmentDate === null ||
      (body.status !== undefined &&
        body.status !== "ACTIVE" &&
        body.status !== "INACTIVE")
    )
      return errorResponse("Invalid enrollmentDate or status", 400);
    if (body.classId) {
      const classroom = await prisma.class.findUnique({
        where: { id: body.classId as string },
        include: { _count: { select: { students: true } } },
      });
      const currentStudent = await prisma.student.findUnique({
        where: { id },
        select: { classId: true },
      });
      if (!classroom) return errorResponse("Classroom not found", 404);
      if (
        classroom.capacity !== null &&
        classroom._count.students >= classroom.capacity &&
        currentStudent?.classId !== body.classId
      )
        return errorResponse("This classroom is full", 409);
    }
    const student = await prisma.student.update({
      where: { id },
      data: {
        firstName: body.firstName?.trim(),
        lastName: body.lastName?.trim(),
        email: body.email?.trim(),
        phone: body.phone as string | null | undefined,
        grade: body.grade?.trim(),
        enrollmentDate,
        status: body.status,
        userId: body.userId as string | null | undefined,
        classId: body.classId as string | null | undefined,
      },
    });
    return NextResponse.json({ data: student });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Student email or userId already exists", 409);
    return errorResponse("Student not found or invalid request body", 400);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { id } = await params;
  try {
    await prisma.student.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch {
    return errorResponse("Student not found", 404);
  }
}
