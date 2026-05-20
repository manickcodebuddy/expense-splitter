import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { listGroupsForUser } from "@/lib/groups";
import { DashboardClient } from "./dashboard-client";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) redirect("/auth");

  const session = await verifySessionToken(token);
  if (!session) redirect("/auth");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, name: true },
  });
  if (!user) redirect("/auth");

  const groups = await listGroupsForUser(user.id);

  return (
    <DashboardClient
      user={user}
      groups={groups.map((g) => ({
        id: g.id,
        name: g.name,
        context: g.context,
        memberCount: g.members.length,
      }))}
    />
  );
}
