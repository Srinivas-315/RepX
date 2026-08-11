/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("@prisma/client");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
require("dotenv").config();

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  const users = await prisma.user.findMany({
    include: {
      programs: true
    }
  });

  console.log("USERS:", JSON.stringify(users, null, 2));

  const programs = await prisma.workoutProgram.findMany({
    include: {
      days: true
    }
  });
  console.log("PROGRAMS:", JSON.stringify(programs, null, 2));

  await prisma.$disconnect();
  await pool.end();
}

main().catch(console.error);
