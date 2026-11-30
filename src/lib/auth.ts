import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/db";

const scryptAsync = promisify(scrypt);
const sessionCookieName = "school_session";
const sessionDurationSeconds = 60 * 60 * 24 * 7;
const passwordKeyLength = 64;

export type SessionUser = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scryptAsync(
    password,
    salt,
    passwordKeyLength,
  )) as Buffer;
  return `scrypt:${salt}:${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, salt, key] = storedHash.split(":");
  if (algorithm !== "scrypt" || !salt || !key || !/^[a-f\d]+$/i.test(key))
    return false;

  const expectedKey = Buffer.from(key, "hex");
  const actualKey = (await scryptAsync(
    password,
    salt,
    expectedKey.length,
  )) as Buffer;
  return (
    actualKey.length === expectedKey.length &&
    timingSafeEqual(actualKey, expectedKey)
  );
}

export async function createSession(userId: string, remember = false) {
  const durationSeconds = remember ? sessionDurationSeconds : 60 * 60 * 24;
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + durationSeconds * 1000);
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt },
  });
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function deleteCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  cookieStore.delete(sessionCookieName);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (
    !session ||
    session.expiresAt <= new Date() ||
    session.user.status !== "ACTIVE"
  )
    return null;

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
  };
}

export async function authorizeApi(
  allowedRoles: Role[] = [Role.ADMIN, Role.STAFF],
) {
  const user = await getCurrentUser();
  if (!user)
    return {
      user: null,
      response: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      ),
    };
  if (!allowedRoles.includes(user.role))
    return {
      user: null,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  return { user, response: null };
}

export async function authorizeAdminApi() {
  return authorizeApi([Role.ADMIN]);
}
