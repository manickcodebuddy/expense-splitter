import { describe, expect, it } from "vitest";
import { POST as signin } from "./route";
import { POST as signup } from "../signup/route";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

function jsonRequest(url: string, body: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function createUser(email: string, password: string) {
  const res = await signup(
    jsonRequest("http://localhost/api/auth/signup", { email, password })
  );
  expect(res.status).toBe(201);
}

describe("POST /api/auth/signin", () => {
  it("returns an authenticated session for valid credentials", async () => {
    await createUser("carol@example.com", "supersecret1");

    const res = await signin(
      jsonRequest("http://localhost/api/auth/signin", {
        email: "carol@example.com",
        password: "supersecret1",
      })
    );

    expect(res.status).toBe(200);
    const body = (await res.json()) as { user: { id: string; email: string } };
    expect(body.user.email).toBe("carol@example.com");

    const cookie = res.cookies.get(SESSION_COOKIE_NAME);
    expect(cookie?.value).toBeTruthy();
    const payload = await verifySessionToken(cookie!.value);
    expect(payload?.userId).toBe(body.user.id);
  });

  it("returns a generic 400 for a wrong password and does not reveal that the email exists", async () => {
    await createUser("dave@example.com", "supersecret1");

    const res = await signin(
      jsonRequest("http://localhost/api/auth/signin", {
        email: "dave@example.com",
        password: "wrongpassword",
      })
    );

    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).toBe("Invalid email or password");
    expect(res.cookies.get(SESSION_COOKIE_NAME)).toBeUndefined();
  });

  it("returns the same generic 400 for an unknown email", async () => {
    const res = await signin(
      jsonRequest("http://localhost/api/auth/signin", {
        email: "nobody@example.com",
        password: "anything12",
      })
    );

    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).toBe("Invalid email or password");
    expect(res.cookies.get(SESSION_COOKIE_NAME)).toBeUndefined();
  });

  it("returns wrong-password and unknown-email responses with comparable timing", async () => {
    await createUser("eve@example.com", "supersecret1");

    const samples = 10;
    const wrongPasswordTimings: number[] = [];
    const unknownEmailTimings: number[] = [];

    for (let i = 0; i < samples; i++) {
      const t1 = performance.now();
      await signin(
        jsonRequest("http://localhost/api/auth/signin", {
          email: "eve@example.com",
          password: "wrongpassword",
        })
      );
      wrongPasswordTimings.push(performance.now() - t1);

      const t2 = performance.now();
      await signin(
        jsonRequest("http://localhost/api/auth/signin", {
          email: "ghost@example.com",
          password: "anything12",
        })
      );
      unknownEmailTimings.push(performance.now() - t2);
    }

    const median = (arr: number[]) => {
      const sorted = [...arr].sort((a, b) => a - b);
      return sorted[Math.floor(sorted.length / 2)];
    };
    const wrong = median(wrongPasswordTimings);
    const unknown = median(unknownEmailTimings);
    const ratio = Math.max(wrong, unknown) / Math.min(wrong, unknown);

    expect(ratio).toBeLessThan(5);
  });

  it("returns 400 for a malformed email", async () => {
    const res = await signin(
      jsonRequest("http://localhost/api/auth/signin", {
        email: "not-an-email",
        password: "anything12",
      })
    );
    expect(res.status).toBe(400);
  });
});
