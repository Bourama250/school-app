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

export async function GET(_request: Request, { params }: Context) {
  const { response } = await authorizeApi();
  if (response) return response;
  const { id } = await params;
  const tutor = await prisma.tutor.findUnique({ where: { id } });
  return tutor
    ? NextResponse.json({ data: tutor })
    : errorResponse("Tutor not found", 404);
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
      return errorResponse("Invalid tutor fields", 400);
    if (
      body.status !== undefined &&
      body.status !== "ACTIVE" &&
      body.status !== "INACTIVE"
    )
      return errorResponse("status must be ACTIVE or INACTIVE", 400);
    const tutor = await prisma.tutor.update({
      where: { id },
      data: {
        firstName: body.firstName?.trim(),
        lastName: body.lastName?.trim(),
        email: body.email?.trim(),
        phone: body.phone as string | null | undefined,
        subject: body.subject?.trim(),
        status: body.status,
        userId: body.userId as string | null | undefined,
      },
    });
    return NextResponse.json({ data: tutor });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Tutor email or userId already exists", 409);
    return errorResponse("Tutor not found or invalid request body", 400);
  }
}
export async function DELETE(_request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { id } = await params;
  try {
    await prisma.tutor.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch {
    return errorResponse("Tutor not found", 404);
  }
}
