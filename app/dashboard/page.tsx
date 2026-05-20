import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { SignOutButton } from "./sign-out-button";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) redirect("/auth");

  const session = await verifySessionToken(token);
  if (!session) redirect("/auth");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true, createdAt: true },
  });
  if (!user) redirect("/auth");

  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50/60 to-white px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-2xl">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-emerald-800 tracking-tight">
              SplitEase
            </h1>
            <p className="text-xs tracking-[0.25em] text-gray-500 font-medium mt-0.5">
              FINANCIAL TRANSPARENCY
            </p>
          </div>
          <SignOutButton />
        </header>

        <section className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome{user.name ? `, ${user.name}` : ""}.
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            You&apos;re signed in as{" "}
            <span className="font-medium text-gray-900">{user.email}</span>.
          </p>
          <p className="mt-6 text-sm text-gray-500">
            Your groups and expenses will appear here.
          </p>
        </section>
      </div>
    </main>
  );
}
