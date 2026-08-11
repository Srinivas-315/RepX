import "dotenv/config";
import { prisma } from "./src/lib/prisma";

async function fixIndices() {
  await prisma.workoutProgram.deleteMany();
  console.log("Deleted all programs to let them regenerate.");
}

fixIndices().catch(console.error).finally(() => prisma.$disconnect());
