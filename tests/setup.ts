import path from "node:path";
import { beforeEach, afterAll } from "vitest";

const TEST_DB_PATH = path.resolve(process.cwd(), "tests/.test.db");
process.env.DATABASE_URL = `file:${TEST_DB_PATH}`;
process.env.JWT_SECRET = "test-jwt-secret-must-be-at-least-32-characters-long";

const { prisma } = await import("@/lib/prisma");

beforeEach(async () => {
  await prisma.groupMembership.deleteMany();
  await prisma.group.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
