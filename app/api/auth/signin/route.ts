import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  sessionCookieOptions,
  signSessionToken,
  timingSafeDummyCompare,
  verifyPassword,
} from "@/lib/auth";
import { signinSchema } from "@/lib/validation";

export const runtime = "nodejs";

const GENERIC_AUTH_ERROR = { error: "Invalid email or password" };

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(GENERIC_AUTH_ERROR, { status: 400 });
  }

  const parsed = signinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(GENERIC_AUTH_ERROR, { status: 400 });
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Always run a bcrypt comparison so unknown-email and wrong-password
  // responses take the same wall-clock time and cannot be distinguished
  // by a network attacker enumerating valid emails.
  if (!user) {
    await timingSafeDummyCompare(password);
    return NextResponse.json(GENERIC_AUTH_ERROR, { status: 400 });
  }

  const passwordOk = await verifyPassword(password, user.passwordHash);
  if (!passwordOk) {
    return NextResponse.json(GENERIC_AUTH_ERROR, { status: 400 });
  }

  const token = await signSessionToken({ userId: user.id });
  const response = NextResponse.json(
    { user: { id: user.id, email: user.email, name: user.name } },
    { status: 200 }
  );
  response.cookies.set({ ...sessionCookieOptions(), value: token });
  return response;
}
