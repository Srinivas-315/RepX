"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getPrograms() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const programs = await prisma.workoutProgram.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    return { success: true, programs };
  } catch (error) {
    console.error("Failed to get programs:", error);
    return { error: "Failed to load programs." };
  }
}

export async function createProgram(name: string, description?: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    // If this is their first program or we want it active, we'll set it active later.
    // For now, create it as inactive.
    const program = await prisma.workoutProgram.create({
      data: {
        userId: session.user.id,
        name,
        description,
        isActive: false,
        days: {
          create: [
            { dayOfWeek: 0, name: "Monday", isRestDay: true },
            { dayOfWeek: 1, name: "Tuesday", isRestDay: true },
            { dayOfWeek: 2, name: "Wednesday", isRestDay: true },
            { dayOfWeek: 3, name: "Thursday", isRestDay: true },
            { dayOfWeek: 4, name: "Friday", isRestDay: true },
            { dayOfWeek: 5, name: "Saturday", isRestDay: true },
            { dayOfWeek: 6, name: "Sunday", isRestDay: true },
          ]
        }
      },
    });

    revalidatePath("/programs");
    return { success: true, programId: program.id };
  } catch (error) {
    console.error("Failed to create program:", error);
    return { error: "Failed to create program." };
  }
}

export async function renameProgram(programId: string, name: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    await prisma.workoutProgram.updateMany({
      where: { id: programId, userId: session.user.id },
      data: { name },
    });

    revalidatePath("/programs");
    return { success: true };
  } catch (error) {
    console.error("Failed to rename program:", error);
    return { error: "Failed to rename program." };
  }
}

export async function activateProgram(programId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    // Deactivate all others
    await prisma.workoutProgram.updateMany({
      where: { userId: session.user.id },
      data: { isActive: false },
    });

    // Activate the selected one
    await prisma.workoutProgram.updateMany({
      where: { id: programId, userId: session.user.id },
      data: { isActive: true },
    });

    revalidatePath("/programs");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to activate program:", error);
    return { error: "Failed to activate program." };
  }
}

export async function deleteProgram(programId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const program = await prisma.workoutProgram.findFirst({
      where: { id: programId, userId: session.user.id },
    });

    if (!program) return { error: "Program not found." };
    if (program.isActive) return { error: "Cannot delete the active program. Activate another program first." };

    await prisma.workoutProgram.delete({
      where: { id: programId },
    });

    revalidatePath("/programs");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete program:", error);
    return { error: "Failed to delete program." };
  }
}
