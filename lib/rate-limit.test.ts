import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS,
} from "./rate-limit";

function makeLog() {
  return new Map<string, number[]>();
}

describe("checkRateLimit", () => {
  it("allows requests below the limit", () => {
    const log = makeLog();
    const now = Date.now();
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS - 1; i++) {
      const result = checkRateLimit("1.2.3.4", now + i, log);
      expect(result.allowed).toBe(true);
    }
  });

  it("blocks the request that exceeds the limit", () => {
    const log = makeLog();
    const now = Date.now();
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) {
      checkRateLimit("1.2.3.4", now + i, log);
    }
    const result = checkRateLimit("1.2.3.4", now + RATE_LIMIT_MAX_REQUESTS, log);
    expect(result.allowed).toBe(false);
    expect(result.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("allows requests again after the window expires", () => {
    const log = makeLog();
    const now = 1_000_000;
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) {
      checkRateLimit("1.2.3.4", now + i, log);
    }
    // Advance past the full window
    const later = now + RATE_LIMIT_WINDOW_MS + 1;
    const result = checkRateLimit("1.2.3.4", later, log);
    expect(result.allowed).toBe(true);
  });

  it("tracks different IPs independently", () => {
    const log = makeLog();
    const now = Date.now();
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) {
      checkRateLimit("1.2.3.4", now + i, log);
    }
    // A different IP should still be allowed
    const result = checkRateLimit("9.9.9.9", now, log);
    expect(result.allowed).toBe(true);
  });
});
