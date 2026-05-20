import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

export function middleware(request: NextRequest) {
  // Prefer the leftmost (client) address in x-forwarded-for.
  // x-real-ip is set by some reverse proxies as a single address.
  // Falling back to "unknown" means all un-proxied requests share one bucket.
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded
    ? forwarded.split(",")[0].trim()
    : (request.headers.get("x-real-ip") ?? "unknown");

  const { allowed, retryAfterSeconds } = checkRateLimit(ip);

  if (!allowed) {
    return new NextResponse(JSON.stringify({ error: "Too many requests" }), {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(retryAfterSeconds),
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/auth/:path*"],
};
