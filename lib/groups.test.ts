import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import {
  createGroup,
  getGroupForUser,
  listGroupsForUser,
} from "@/lib/groups";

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

  it("rejects a blank context to avoid storing empty strings", async () => {
    const user = await makeUser();

    await expect(
      createGroup(user.id, { name: "Trip", context: "   " })
    ).rejects.toBeInstanceOf(ZodError);

    expect(await prisma.group.count()).toBe(0);
  });
});

describe("listGroupsForUser", () => {
  it("returns only groups the user is a member of, newest first", async () => {
    const creator = await makeUser("creator@example.com");
    const other = await makeUser("other@example.com");

    const first = await createGroup(creator.id, { name: "First" });
    const second = await createGroup(creator.id, { name: "Second" });
    await createGroup(other.id, { name: "Not Mine" });

    const groups = await listGroupsForUser(creator.id);

    expect(groups.map((g) => g.id)).toEqual([second.id, first.id]);
    expect(groups[0].members).toHaveLength(1);
    expect(groups[0].members[0].user.email).toBe("creator@example.com");
  });

  it("returns an empty array for a user with no groups", async () => {
    const user = await makeUser();
    const groups = await listGroupsForUser(user.id);
    expect(groups).toEqual([]);
  });
});

describe("getGroupForUser", () => {
  it("returns the group with its members when the user belongs", async () => {
    const user = await makeUser();
    const group = await createGroup(user.id, { name: "Roomies" });

    const found = await getGroupForUser(user.id, group.id);

    expect(found?.id).toBe(group.id);
    expect(found?.members).toHaveLength(1);
    expect(found?.members[0].user.id).toBe(user.id);
  });

  it("returns null when the user is not a member", async () => {
    const creator = await makeUser("creator@example.com");
    const stranger = await makeUser("stranger@example.com");
    const group = await createGroup(creator.id, { name: "Private" });

    const found = await getGroupForUser(stranger.id, group.id);
    expect(found).toBeNull();
  });

  it("returns null when the group does not exist", async () => {
    const user = await makeUser();
    const found = await getGroupForUser(user.id, "does-not-exist");
    expect(found).toBeNull();
  });
});
