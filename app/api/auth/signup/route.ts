import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  sessionCookieOptions,
  signSessionToken,
} from "@/lib/auth";
import { signupSchema } from "@/lib/validation";

export const runtime = "nodejs";

const GENERIC_ERROR = { error: "Unable to create account" };

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(GENERIC_ERROR, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", fields: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const { email, password, name } = parsed.data;
  const passwordHash = await hashPassword(password);

  let user;
  try {
    user = await prisma.user.create({
      data: { email, passwordHash, name },
      select: { id: true, email: true, name: true, createdAt: true },
    });
  } catch (err) {
    // Duplicate-email collisions return the same generic error as other
    // failures so the endpoint cannot be used to enumerate registered emails.
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(GENERIC_ERROR, { status: 400 });
    }
    throw err;
  }

  const token = await signSessionToken({ userId: user.id });
  const response = NextResponse.json({ user }, { status: 201 });
  response.cookies.set({ ...sessionCookieOptions(), value: token });
  return response;
}
