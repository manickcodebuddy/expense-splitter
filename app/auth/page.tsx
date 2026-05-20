import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { AuthCard } from "./auth-card";

export const dynamic = "force-dynamic";

export default async function AuthPage() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const session = await verifySessionToken(token);
    if (session) redirect("/dashboard");
  }

  return (
    <main className="min-h-screen flex flex-col items-center bg-gradient-to-b from-emerald-50/60 to-white px-4 py-10 sm:py-16">
      <AuthCard />
    </main>
  );
}
