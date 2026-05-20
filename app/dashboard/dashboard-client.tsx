"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreateGroupModal } from "./create-group-modal";

type GroupSummary = {
  id: string;
  name: string;
  context: string | null;
  memberCount: number;
};

type Props = {
  user: { id: string; email: string; name: string | null };
  groups: GroupSummary[];
};

export function DashboardClient({ user, groups }: Props) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/signout", { method: "POST" });
    } finally {
      router.push("/auth");
      router.refresh();
    }
  }

  const initial = (user.name ?? user.email).trim().slice(0, 1).toUpperCase();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      <aside className="hidden md:flex md:flex-col md:w-60 md:shrink-0 border-r border-gray-200 bg-white">
        <div className="px-6 pt-7 pb-8">
          <p className="text-2xl font-extrabold text-emerald-800 tracking-tight">
            SplitEase
          </p>
          <p className="mt-1 text-xs text-gray-500">Expense Tracking</p>
        </div>

        <nav className="px-3 flex-1" aria-label="Primary">
          <Link
            href="/dashboard"
            aria-current="page"
            className="flex items-center gap-3 rounded-lg bg-gray-100 px-3 py-2.5 text-sm font-semibold text-gray-900"
          >
            <UsersIcon className="h-5 w-5" />
            Groups
          </Link>
        </nav>

        <div className="px-3 pb-6 border-t border-gray-100 pt-4 mt-4">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <span
              aria-hidden
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-white text-sm font-semibold"
            >
              {initial}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user.name ?? user.email}
              </p>
              {user.name ? (
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors disabled:opacity-60"
          >
            <LogoutIcon className="h-5 w-5" />
            {signingOut ? "Signing out…" : "Logout"}
          </button>
        </div>
      </aside>

      <header className="md:hidden flex items-center justify-between px-4 py-4 bg-white border-b border-gray-200">
        <p className="text-lg font-extrabold text-emerald-800 tracking-tight">
          SplitEase
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="text-sm font-semibold text-gray-700 hover:text-gray-900 disabled:opacity-60"
        >
          {signingOut ? "Signing out…" : "Logout"}
        </button>
      </header>

      <main className="flex-1 px-4 sm:px-8 py-8 sm:py-10">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                Your Groups
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Track shared expenses with friends and family
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-semibold px-5 py-3 text-sm transition-colors"
            >
              <PlusIcon className="h-5 w-5" />
              Create New Group
            </button>
          </div>

          <ul
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            aria-label="Your groups"
          >
            {groups.map((group) => (
              <li key={group.id}>
                <Link
                  href={`/dashboard/groups/${group.id}`}
                  className="group flex flex-col h-full rounded-2xl bg-white border border-gray-200 hover:border-emerald-300 hover:shadow-sm transition-all p-5"
                >
                  <span
                    aria-hidden
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 mb-4"
                  >
                    <UsersIcon className="h-5 w-5" />
                  </span>
                  <p className="text-lg font-bold text-gray-900 truncate">
                    {group.name}
                  </p>
                  <p className="mt-1 text-sm text-gray-500 truncate">
                    {group.memberCount} {group.memberCount === 1 ? "member" : "members"}
                    {group.context ? ` • ${group.context}` : ""}
                  </p>
                  <span className="mt-auto pt-4 flex items-center justify-end text-sm font-semibold tracking-wider text-emerald-700 group-hover:text-emerald-800">
                    OPEN
                    <ChevronRightIcon className="h-4 w-4 ml-1" />
                  </span>
                </Link>
              </li>
            ))}

            <li>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="w-full h-full min-h-[180px] rounded-2xl border-2 border-dashed border-gray-300 hover:border-emerald-400 hover:bg-emerald-50/40 transition-colors flex flex-col items-center justify-center gap-2 p-5 text-center"
              >
                <span
                  aria-hidden
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-500"
                >
                  <PlusIcon className="h-5 w-5" />
                </span>
                <p className="text-base font-semibold text-gray-900">
                  New Group
                </p>
                <p className="text-xs text-gray-500">
                  Click to create another group
                </p>
              </button>
            </li>
          </ul>
        </div>
      </main>

      <CreateGroupModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className={className}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
      />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className={className}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4.5v15m7.5-7.5h-15"
      />
    </svg>
  );
}

function LogoutIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      className={className}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l3 3m0 0l-3 3m3-3H2.25"
      />
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className={className}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m8.25 4.5 7.5 7.5-7.5 7.5"
      />
    </svg>
  );
}
