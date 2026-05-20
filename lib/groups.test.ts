import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { createGroup } from "@/lib/groups";

async function makeUser(email = "creator@example.com") {
  return prisma.user.create({
    data: { email, passwordHash: "irrelevant-for-this-test" },
  });
}

describe("createGroup", () => {
  it("persists a group and a creator membership together", async () => {
    const user = await makeUser();

    const group = await createGroup(user.id, {
      name: "Goa Trip",
      context: "April long weekend",
    });

    expect(group.id).toMatch(/^[a-z0-9]+$/i);
    expect(group.name).toBe("Goa Trip");
    expect(group.context).toBe("April long weekend");
    expect(group.createdById).toBe(user.id);

    const persistedGroup = await prisma.group.findUnique({
      where: { id: group.id },
    });
    expect(persistedGroup).not.toBeNull();

    const memberships = await prisma.groupMembership.findMany({
      where: { groupId: group.id },
    });
    expect(memberships).toHaveLength(1);
    expect(memberships[0].userId).toBe(user.id);
  });

  it("rejects a missing group name and writes nothing", async () => {
    const user = await makeUser();

    await expect(
      createGroup(user.id, { context: "Has context but no name" })
    ).rejects.toBeInstanceOf(ZodError);

    expect(await prisma.group.count()).toBe(0);
    expect(await prisma.groupMembership.count()).toBe(0);
  });

  it("rejects a blank group name and writes nothing", async () => {
    const user = await makeUser();

    await expect(
      createGroup(user.id, { name: "   " })
    ).rejects.toBeInstanceOf(ZodError);

    expect(await prisma.group.count()).toBe(0);
    expect(await prisma.groupMembership.count()).toBe(0);
  });
});
