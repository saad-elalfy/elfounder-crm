import path from "node:path";
import { defineConfig } from "prisma/config";
import { configDotenv } from "dotenv";

// prisma.config.ts is evaluated before Prisma loads .env, so we load it manually
configDotenv();

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
