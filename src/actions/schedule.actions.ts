"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateProgramDay(dayId: string, data: { name?: string; emphasis?: string | null; isRestDay?: boolean }) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const day = await prisma.programDay.findUnique({
      where: { id: dayId },
      include: { program: true },
    });

    if (!day || day.program.userId !== session.user.id) {
      return { error: "Unauthorized" };
    }

    await prisma.programDay.update({
      where: { id: dayId },
      data,
    });

    revalidatePath(`/programs/${day.programId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to update day:", error);
    return { error: "Failed to update day." };
  }
}
