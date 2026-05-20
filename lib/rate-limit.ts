export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX_REQUESTS = 10;

// In-memory store; resets on server restart. For multi-instance deployments
// replace with a shared store (e.g. Redis). "unknown" IPs share one bucket,
// which can cause false positives behind a misconfigured proxy.
const store = new Map<string, number[]>();

export function checkRateLimit(
  ip: string,
  now = Date.now(),
  log = store,
): { allowed: boolean; retryAfterSeconds: number } {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (log.get(ip) ?? []).filter((t) => t > windowStart);

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  timestamps.push(now);
  log.set(ip, timestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}
