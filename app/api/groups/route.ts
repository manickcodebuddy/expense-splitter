import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createGroup, listGroupsForUser } from "@/lib/groups";
import { getServerSession } from "@/lib/server-auth";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const groups = await listGroupsForUser(session.userId);
  return NextResponse.json({ groups }, { status: 200 });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const group = await createGroup(session.userId, body);
    return NextResponse.json({ group }, { status: 201 });
  } catch (err) {
    if (err instanceof ZodError) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of err.issues) {
        const key = issue.path.join(".") || "form";
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        { error: "Invalid group data", fieldErrors },
        { status: 400 }
      );
    }
    throw err;
  }
}
