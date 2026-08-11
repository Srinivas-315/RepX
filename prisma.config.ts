// RepX — Prisma Configuration
// Prisma v7 requires connection URLs in config, not schema
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Pooled connection (via pgbouncer) for Prisma Client queries
    url: process.env["DIRECT_URL"],
  },
});
