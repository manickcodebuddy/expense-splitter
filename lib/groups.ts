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
    .max(255, "Group context must be at most 255 characters")
    .optional(),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;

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
    include: { members: true },
  });
}
