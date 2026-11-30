import { NextResponse } from "next/server";
import {
  errorResponse,
  isRecord,
  isUniqueConstraintError,
} from "@/lib/api-helpers";
import { getResource, normalizeData } from "@/lib/resource-api";
import { authorizeAdminApi, authorizeApi } from "@/lib/auth";

type Context = { params: Promise<{ resource: string; id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { response } = await authorizeApi();
  if (response) return response;
  const { resource, id } = await params;
  const target = getResource(resource);
  if (!target) return errorResponse("Unknown API resource", 404);
  const data = await target.delegate.findUnique({
    where: { id },
    include: target.include,
  });
  return data
    ? NextResponse.json({ data })
    : errorResponse("Record not found", 404);
}

export async function PATCH(request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { resource, id } = await params;
  const target = getResource(resource);
  if (!target) return errorResponse("Unknown API resource", 404);
  try {
    const body = await request.json();
    if (!isRecord(body))
      return errorResponse("Request body must be an object", 400);
    const data = await target.delegate.update({
      where: { id },
      data: normalizeData(body),
      include: target.include,
    });
    return NextResponse.json({ data });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse(
        "A record with these unique values already exists",
        409,
      );
    return errorResponse("Record not found or invalid data", 400);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { resource, id } = await params;
  const target = getResource(resource);
  if (!target) return errorResponse("Unknown API resource", 404);
  try {
    await target.delegate.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch {
    return errorResponse("Record not found", 404);
  }
}
