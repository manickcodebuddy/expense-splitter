import { describe, expect, it } from "vitest";
import { POST } from "./route";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

function jsonRequest(body: unknown): Request {
  return new Request("http://localhost/api/auth/signup", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/signup", () => {
  it("creates a new account and returns an authenticated session", async () => {
    const res = await POST(
      jsonRequest({ email: "alice@example.com", password: "supersecret1" })
    );

    expect(res.status).toBe(201);
    const body = (await res.json()) as { user: { id: string; email: string } };
    expect(body.user.email).toBe("alice@example.com");
    expect(body.user.id).toMatch(/^[a-z0-9]+$/i);

    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${SESSION_COOKIE_NAME}=`);
    expect(setCookie.toLowerCase()).toContain("httponly");

    const cookie = res.cookies.get(SESSION_COOKIE_NAME);
    expect(cookie?.value).toBeTruthy();
    const payload = await verifySessionToken(cookie!.value);
    expect(payload?.userId).toBe(body.user.id);

    const persisted = await prisma.user.findUnique({
      where: { email: "alice@example.com" },
    });
    expect(persisted).not.toBeNull();
    expect(persisted!.passwordHash).not.toContain("supersecret1");
  });

  it("normalizes email to lowercase and trims it", async () => {
    const res = await POST(
      jsonRequest({ email: "  Bob@Example.COM  ", password: "supersecret1" })
    );
    expect(res.status).toBe(201);
    const persisted = await prisma.user.findUnique({
      where: { email: "bob@example.com" },
    });
    expect(persisted).not.toBeNull();
  });

  it("returns 422 for a malformed email", async () => {
    const res = await POST(jsonRequest({ email: "not-an-email", password: "supersecret1" }));
    expect(res.status).toBe(422);
  });

  it("returns 422 for a weak password", async () => {
    const res = await POST(jsonRequest({ email: "weak@example.com", password: "short" }));
    expect(res.status).toBe(422);
  });

  it("returns a generic 400 for a duplicate email and does not set a session", async () => {
    await POST(jsonRequest({ email: "dup@example.com", password: "supersecret1" }));

    const res = await POST(
      jsonRequest({ email: "dup@example.com", password: "anotherpass1" })
    );

    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).not.toMatch(/exist|taken|already|registered/i);
    expect(res.cookies.get(SESSION_COOKIE_NAME)).toBeUndefined();
  });

  it("returns 400 for a non-JSON body", async () => {
    const req = new Request("http://localhost/api/auth/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "not json",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
