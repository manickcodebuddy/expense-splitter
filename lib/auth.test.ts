import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "./auth";

describe("password hashing", () => {
  it("hashes a password to a bcrypt string", async () => {
    const hash = await hashPassword("correct-horse-battery-staple");
    expect(hash).toMatch(/^\$2[aby]\$\d{2}\$/);
    expect(hash).not.toContain("correct-horse-battery-staple");
  });

  it("verifies the original password against its hash", async () => {
    const hash = await hashPassword("hunter2hunter2");
    expect(await verifyPassword("hunter2hunter2", hash)).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("hunter2hunter2");
    expect(await verifyPassword("wrongpassword", hash)).toBe(false);
  });
});

describe("session JWT", () => {
  it("signs and verifies a token round-trip", async () => {
    const token = await signSessionToken({ userId: "user_abc" });
    const payload = await verifySessionToken(token);
    expect(payload).toEqual({ userId: "user_abc" });
  });

  it("returns null for a tampered token", async () => {
    const token = await signSessionToken({ userId: "user_abc" });
    const tampered = token.slice(0, -2) + "xx";
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("returns null for a malformed token", async () => {
    expect(await verifySessionToken("not.a.jwt")).toBeNull();
  });
});
