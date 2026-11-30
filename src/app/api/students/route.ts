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
  const students = await prisma.student.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: students });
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
      !isNonEmptyString(body.grade) ||
      !isOptionalString(body.phone) ||
      !isOptionalString(body.userId) ||
      !isOptionalString(body.classId)
    )
      return errorResponse(
        "firstName, lastName, email, and grade are required",
        400,
      );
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
      if (!classroom) return errorResponse("Classroom not found", 404);
      if (
        classroom.capacity !== null &&
        classroom._count.students >= classroom.capacity
      )
        return errorResponse("This classroom is full", 409);
    }
    const student = await prisma.student.create({
      data: {
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        email: body.email.trim(),
        phone: body.phone as string | undefined,
        grade: body.grade.trim(),
        enrollmentDate,
        status: body.status,
        userId: body.userId as string | undefined,
        classId: body.classId as string | undefined,
      },
    });
    return NextResponse.json({ data: student }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Student email or userId already exists", 409);
    return errorResponse("Invalid request body", 400);
  }
}
