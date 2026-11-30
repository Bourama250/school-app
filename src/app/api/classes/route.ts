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

function validCapacity(value: unknown) {
  return (
    value === undefined ||
    value === null ||
    (typeof value === "number" && Number.isInteger(value) && value > 0)
  );
}

export async function GET() {
  const { response } = await authorizeApi();
  if (response) return response;
  const classes = await prisma.class.findMany({
    orderBy: { name: "asc" },
    include: { teacher: true, _count: { select: { students: true } } },
  });
  return NextResponse.json({ data: classes });
}

export async function POST(request: Request) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  try {
    const body = await request.json();
    if (
      !isRecord(body) ||
      !isNonEmptyString(body.name) ||
      !isNonEmptyString(body.number) ||
      !isNonEmptyString(body.code) ||
      !isOptionalString(body.grade) ||
      !isOptionalString(body.subject) ||
      !isOptionalString(body.room) ||
      !isOptionalString(body.schedule) ||
      !isOptionalString(body.academicYear) ||
      !isOptionalString(body.teacherId) ||
      !validCapacity(body.capacity)
    )
      return errorResponse(
        "name, number, and code are required; optional fields must be valid",
        400,
      );
    if (
      body.status !== undefined &&
      body.status !== "ACTIVE" &&
      body.status !== "INACTIVE"
    )
      return errorResponse("status must be ACTIVE or INACTIVE", 400);
    const classroom = await prisma.class.create({
      data: {
        name: body.name.trim(),
        number: body.number.trim(),
        code: body.code.trim(),
        grade: body.grade as string | undefined,
        subject: body.subject as string | undefined,
        room: body.room as string | undefined,
        schedule: body.schedule as string | undefined,
        academicYear: body.academicYear as string | undefined,
        capacity: body.capacity as number | undefined,
        status: body.status,
        teacherId: body.teacherId as string | undefined,
      },
      include: { teacher: true, _count: { select: { students: true } } },
    });
    return NextResponse.json({ data: classroom }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Class number or code already exists", 409);
    return errorResponse("Invalid classroom data", 400);
  }
}
