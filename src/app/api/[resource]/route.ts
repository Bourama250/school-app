import { NextResponse } from "next/server";
import {
  errorResponse,
  isRecord,
  isUniqueConstraintError,
} from "@/lib/api-helpers";
import { getResource, normalizeData } from "@/lib/resource-api";
import { authorizeAdminApi, authorizeApi } from "@/lib/auth";

type Context = { params: Promise<{ resource: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { response } = await authorizeApi();
  if (response) return response;
  const { resource } = await params;
  const target = getResource(resource);
  if (!target) return errorResponse("Unknown API resource", 404);
  const data = await target.delegate.findMany({
    orderBy: { createdAt: "desc" },
    include: target.include,
  });
  return NextResponse.json({ data });
}

export async function POST(request: Request, { params }: Context) {
  const { response } = await authorizeAdminApi();
  if (response) return response;
  const { resource } = await params;
  const target = getResource(resource);
  if (!target) return errorResponse("Unknown API resource", 404);
  try {
    const body = await request.json();
    if (!isRecord(body))
      return errorResponse("Request body must be an object", 400);
    const data = await target.delegate.create({
      data: normalizeData(body),
      include: target.include,
    });
    return NextResponse.json({ data }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error))
      return errorResponse(
        "A record with these unique values already exists",
        409,
      );
    return errorResponse("Invalid resource data", 400);
  }
}
