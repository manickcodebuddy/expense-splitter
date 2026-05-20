import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { getGroupForUser } from "@/lib/groups";

export const dynamic = "force-dynamic";

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) redirect("/auth");

  const session = await verifySessionToken(token);
  if (!session) redirect("/auth");

  const group = await getGroupForUser(session.userId, id);
  if (!group) redirect("/dashboard");

  return (
    <main className="min-h-screen bg-gradient-to-b from-emerald-50/60 to-white px-4 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-2xl">
        <Link
          href="/dashboard"
          className="inline-flex items-center text-sm font-semibold tracking-wider text-emerald-700 hover:text-emerald-800 mb-6"
        >
          ← BACK TO GROUPS
        </Link>

        <section className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6 sm:p-8 mb-6">
          <h1 className="text-3xl font-extrabold text-emerald-800 tracking-tight">
            {group.name}
          </h1>
          {group.context ? (
            <p className="mt-2 text-sm text-gray-600">{group.context}</p>
          ) : null}
        </section>

        <section className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6 sm:p-8">
          <header className="mb-5">
            <h2 className="text-lg font-bold text-gray-900">
              Members ({group.members.length})
            </h2>
          </header>
          <ul className="flex flex-col gap-2" aria-label="Group members">
            {group.members.map((member) => {
              const isYou = member.userId === session.userId;
              return (
                <li
                  key={member.id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">
                      {member.user.name ?? member.user.email}
                      {isYou ? (
                        <span className="ml-2 text-xs font-semibold tracking-wider text-emerald-700">
                          (YOU)
                        </span>
                      ) : null}
                    </p>
                    {member.user.name ? (
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {member.user.email}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </main>
  );
}
