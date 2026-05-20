import { execSync } from "node:child_process";
import { existsSync, unlinkSync } from "node:fs";
import path from "node:path";

const TEST_DB_PATH = path.resolve(process.cwd(), "tests/.test.db");
const TEST_DB_URL = `file:${TEST_DB_PATH}`;

export default async function globalSetup() {
  process.env.DATABASE_URL = TEST_DB_URL;
  process.env.JWT_SECRET = "test-jwt-secret-must-be-at-least-32-characters-long";

  if (existsSync(TEST_DB_PATH)) {
    unlinkSync(TEST_DB_PATH);
  }

  execSync("npx prisma db push --skip-generate", {
    env: { ...process.env, DATABASE_URL: TEST_DB_URL },
    stdio: "inherit",
  });

  return async () => {
    if (existsSync(TEST_DB_PATH)) {
      unlinkSync(TEST_DB_PATH);
    }
  };
}
