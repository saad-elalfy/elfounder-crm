import path from "node:path";
import { defineConfig } from "prisma/config";

// Only specifies schema path; DATABASE_URL is read from env("DATABASE_URL")
// in prisma/schema.prisma by the CLI (works both locally and on Vercel).
export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
});
