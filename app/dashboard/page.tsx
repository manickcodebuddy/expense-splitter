import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { listGroupsForUser } from "@/lib/groups";
import { SignOutButton } from "./sign-out-button";
import { CreateGroupForm } from "./create-group-form";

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

  const groups = await listGroupsForUser(user.id);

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

        <section className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6 sm:p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome{user.name ? `, ${user.name}` : ""}.
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            You&apos;re signed in as{" "}
            <span className="font-medium text-gray-900">{user.email}</span>.
          </p>
        </section>

        <section className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6 sm:p-8 mb-6">
          <header className="mb-5">
            <h3 className="text-lg font-bold text-gray-900">Your groups</h3>
            <p className="mt-1 text-sm text-gray-500">
              Each group is a separate context for tracking shared expenses.
            </p>
          </header>

          {groups.length === 0 ? (
            <p className="text-sm text-gray-500">
              You haven&apos;t created any groups yet. Use the form below to get
              started.
            </p>
          ) : (
            <ul className="flex flex-col gap-3" aria-label="Your groups">
              {groups.map((group) => (
                <li key={group.id}>
                  <Link
                    href={`/dashboard/groups/${group.id}`}
                    className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 hover:bg-emerald-50/50 hover:border-emerald-200 transition-colors px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {group.name}
                      </p>
                      {group.context ? (
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          {group.context}
                        </p>
                      ) : null}
                    </div>
                    <span
                      aria-hidden
                      className="text-emerald-700 font-semibold text-sm tracking-wider"
                    >
                      OPEN →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6 sm:p-8">
          <header className="mb-5">
            <h3 className="text-lg font-bold text-gray-900">
              Create a new group
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Name the group and optionally describe its real-world context
              (trip, household, event).
            </p>
          </header>
          <CreateGroupForm />
        </section>
      </div>
    </main>
  );
}
