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

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { id } = await params;
  const admin = await prisma.admin.findUnique({ where: { id } });
  return admin
    ? NextResponse.json({ data: admin })
    : errorResponse("Admin not found", 404);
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
      (body.role !== undefined && !isNonEmptyString(body.role)) ||
      !isOptionalString(body.phone) ||
      !isOptionalString(body.userId)
    )
      return errorResponse("Invalid admin fields", 400);
    if (
      body.status !== undefined &&
      body.status !== "ACTIVE" &&
      body.status !== "INACTIVE"
    )
      return errorResponse("status must be ACTIVE or INACTIVE", 400);
    const admin = await prisma.admin.update({
      where: { id },
      data: {
        firstName: body.firstName?.trim(),
        lastName: body.lastName?.trim(),
        email: body.email?.trim(),
        phone: body.phone as string | null | undefined,
        role: body.role?.trim(),
        status: body.status,
        userId: body.userId as string | null | undefined,
      },
    });
    return NextResponse.json({ data: admin });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse("Admin email or userId already exists", 409);
    return errorResponse("Admin not found or invalid request body", 400);
  }
}
export async function DELETE(_request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { id } = await params;
  try {
    await prisma.admin.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch {
    return errorResponse("Admin not found", 404);
  }
}
