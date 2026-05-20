const REQUIRED_ENV_VARS = ["DATABASE_URL", "JWT_SECRET"] as const;

const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(
    "\n❌ Missing required environment variables:\n" +
      missing.map((k) => `  - ${k}`).join("\n") +
      "\n\nCopy .env.example to .env.local and set all required values.\n"
  );
  process.exit(1);
}

export const env = {
  DATABASE_URL: process.env.DATABASE_URL as string,
  JWT_SECRET: process.env.JWT_SECRET as string,
};
