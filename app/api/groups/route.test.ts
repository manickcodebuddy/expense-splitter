import { beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/prisma";

vi.mock("@/lib/server-auth", () => {
  return {
    getServerSession: vi.fn(),
  };
});

const { getServerSession } = await import("@/lib/server-auth");
const mockedGetServerSession = vi.mocked(getServerSession);

const { GET, POST } = await import("./route");

function jsonRequest(url: string, body: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function makeUser(email = "alice@example.com") {
  return prisma.user.create({
    data: { email, passwordHash: "irrelevant-for-this-test" },
  });
}

beforeEach(() => {
  mockedGetServerSession.mockReset();
});

describe("POST /api/groups", () => {
  it("returns 401 when the request is not authenticated", async () => {
    mockedGetServerSession.mockResolvedValue(null);

    const res = await POST(
      jsonRequest("http://localhost/api/groups", { name: "Trip" })
    );

    expect(res.status).toBe(401);
    expect(await prisma.group.count()).toBe(0);
  });

  it("creates a group and a creator membership and returns 201", async () => {
    const user = await makeUser();
    mockedGetServerSession.mockResolvedValue({ userId: user.id });

    const res = await POST(
      jsonRequest("http://localhost/api/groups", {
        name: "Goa Trip",
        context: "Long weekend",
      })
    );

    expect(res.status).toBe(201);
    const body = (await res.json()) as {
      group: {
        id: string;
        name: string;
        context: string | null;
        createdById: string;
        members: { userId: string }[];
      };
    };
    expect(body.group.name).toBe("Goa Trip");
    expect(body.group.context).toBe("Long weekend");
    expect(body.group.createdById).toBe(user.id);
    expect(body.group.members).toHaveLength(1);
    expect(body.group.members[0].userId).toBe(user.id);

    const memberships = await prisma.groupMembership.findMany({
      where: { groupId: body.group.id },
    });
    expect(memberships).toHaveLength(1);
    expect(memberships[0].userId).toBe(user.id);
  });

  it("creates a group without context when context is omitted", async () => {
    const user = await makeUser();
    mockedGetServerSession.mockResolvedValue({ userId: user.id });

    const res = await POST(
      jsonRequest("http://localhost/api/groups", { name: "Roomies" })
    );

    expect(res.status).toBe(201);
    const body = (await res.json()) as {
      group: { context: string | null };
    };
    expect(body.group.context).toBeNull();
  });

  it("returns 400 with a field error when the name is missing", async () => {
    const user = await makeUser();
    mockedGetServerSession.mockResolvedValue({ userId: user.id });

    const res = await POST(
      jsonRequest("http://localhost/api/groups", { context: "Trip" })
    );

    expect(res.status).toBe(400);
    const body = (await res.json()) as {
      fieldErrors?: Record<string, string>;
    };
    expect(body.fieldErrors?.name).toBeTruthy();
    expect(await prisma.group.count()).toBe(0);
  });

  it("returns 400 when the name is only whitespace", async () => {
    const user = await makeUser();
    mockedGetServerSession.mockResolvedValue({ userId: user.id });

    const res = await POST(
      jsonRequest("http://localhost/api/groups", { name: "   " })
    );

    expect(res.status).toBe(400);
    expect(await prisma.group.count()).toBe(0);
  });

  it("returns 400 when the body is not valid JSON", async () => {
    const user = await makeUser();
    mockedGetServerSession.mockResolvedValue({ userId: user.id });

    const res = await POST(
      new Request("http://localhost/api/groups", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "not-json",
      })
    );

    expect(res.status).toBe(400);
  });
});

describe("GET /api/groups", () => {
  it("returns 401 when the request is not authenticated", async () => {
    mockedGetServerSession.mockResolvedValue(null);

    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("returns an empty list for a user with no groups", async () => {
    const user = await makeUser();
    mockedGetServerSession.mockResolvedValue({ userId: user.id });

    const res = await GET();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { groups: unknown[] };
    expect(body.groups).toEqual([]);
  });

  it("returns only groups the user belongs to, newest first", async () => {
    const user = await makeUser("owner@example.com");
    const other = await makeUser("other@example.com");
    mockedGetServerSession.mockResolvedValue({ userId: user.id });

    // Create two groups for `user` and one for `other`.
    await POST(
      jsonRequest("http://localhost/api/groups", { name: "First" })
    );
    await POST(
      jsonRequest("http://localhost/api/groups", { name: "Second" })
    );

    mockedGetServerSession.mockResolvedValue({ userId: other.id });
    await POST(
      jsonRequest("http://localhost/api/groups", { name: "Not Mine" })
    );

    mockedGetServerSession.mockResolvedValue({ userId: user.id });
    const res = await GET();
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      groups: { name: string; members: { userId: string }[] }[];
    };
    expect(body.groups.map((g) => g.name)).toEqual(["Second", "First"]);
    expect(body.groups[0].members[0].userId).toBe(user.id);
  });
});
