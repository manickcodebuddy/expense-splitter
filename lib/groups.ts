import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Group name is required")
    .max(100, "Group name must be at most 100 characters"),
  context: z
    .string()
    .trim()
    .min(1, "Group context must not be blank")
    .max(255, "Group context must be at most 255 characters")
    .optional(),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;

const memberSelect = {
  id: true,
  userId: true,
  joinedAt: true,
  user: { select: { id: true, email: true, name: true } },
} as const;

export async function createGroup(creatorId: string, input: unknown) {
  const data = createGroupSchema.parse(input);

  return prisma.group.create({
    data: {
      name: data.name,
      context: data.context,
      createdById: creatorId,
      members: {
        create: { userId: creatorId },
      },
    },
    include: { members: { select: memberSelect } },
  });
}

export async function listGroupsForUser(userId: string) {
  return prisma.group.findMany({
    where: { members: { some: { userId } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: { members: { select: memberSelect } },
  });
}

export async function getGroupForUser(userId: string, groupId: string) {
  return prisma.group.findFirst({
    where: { id: groupId, members: { some: { userId } } },
    include: { members: { select: memberSelect } },
  });
}
