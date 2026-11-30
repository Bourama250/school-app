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

type Context = { params: Promise<{ id: string }> };
const classroomInclude = {
  teacher: true,
  students: { orderBy: { lastName: "asc" as const } },
  _count: { select: { students: true } },
};

function validCapacity(value: unknown) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "number" && Number.isInteger(value) && value > 0)
  );
}

export async function GET(_request: Request, { params }: Context) {
  const { response } = await authorizeApi();
  if (response) return response;
  const { id } = await params;
  const classroom = await prisma.class.findUnique({
    where: { id },
    include: classroomInclude,
  });
  return classroom
    ? NextResponse.json({ data: classroom })
    : errorResponse("Classroom not found", 404);
}

export async function PATCH(request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { id } = await params;
  try {
    const body = await request.json();
    if (
      !isRecord(body) ||
      (body.name !== undefined && !isNonEmptyString(body.name)) ||
      (body.number !== undefined && !isNonEmptyString(body.number)) ||
      (body.code !== undefined && !isNonEmptyString(body.code)) ||
      !isOptionalString(body.grade) ||
      !isOptionalString(body.subject) ||
      !isOptionalString(body.room) ||
      !isOptionalString(body.schedule) ||
      !isOptionalString(body.academicYear) ||
      !isOptionalString(body.teacherId) ||
      !validCapacity(body.capacity)
    )
      return errorResponse("Invalid classroom fields", 400);
    if (
      body.status !== undefined &&
      body.status !== "ACTIVE" &&
      body.status !== "INACTIVE"
    )
      return errorResponse("status must be ACTIVE or INACTIVE", 400);
    if (typeof body.capacity === "number") {
      const enrolled = await prisma.student.count({ where: { classId: id } });
      if (body.capacity < enrolled)
        return errorResponse(
          `Capacity cannot be lower than the ${enrolled} assigned students`,
          400,
        );
    }
    const classroom = await prisma.class.update({
      where: { id },
      data: {
        name: body.name?.trim(),
        number: body.number?.trim(),
        code: body.code?.trim(),
        grade: body.grade as string | null | undefined,
        subject: body.subject as string | null | undefined,
        room: body.room as string | null | undefined,
        schedule: body.schedule as string | null | undefined,
        academicYear: body.academicYear as string | null | undefined,
        capacity: body.capacity as number | null | undefined,
        status: body.status,
        teacherId: body.teacherId as string | null | undefined,
      },
      include: classroomInclude,
    });
    return NextResponse.json({ data: classroom });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Class number or code already exists", 409);
    return errorResponse("Classroom not found or invalid data", 400);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { id } = await params;
  try {
    await prisma.class.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch {
    return errorResponse("Classroom not found", 404);
  }
}
