"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function addExerciseToDay(dayId: string, exerciseId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const day = await prisma.programDay.findUnique({
      where: { id: dayId },
      include: { program: true, exercises: true },
    });

    if (!day || day.program.userId !== session.user.id) {
      return { error: "Unauthorized" };
    }

    const sortOrder = day.exercises.length;

    await prisma.programExercise.create({
      data: {
        programDayId: dayId,
        exerciseId,
        sortOrder,
        targetSets: 3,
        targetRepsMin: 8,
        targetRepsMax: 12,
        restSeconds: 90,
      }
    });

    revalidatePath(`/programs/${day.programId}/day/${dayId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to add exercise:", error);
    return { error: "Failed to add exercise." };
  }
}

export async function removeExerciseFromDay(programExerciseId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const programExercise = await prisma.programExercise.findUnique({
      where: { id: programExerciseId },
      include: { programDay: { include: { program: true } } },
    });

    if (!programExercise || programExercise.programDay.program.userId !== session.user.id) {
      return { error: "Unauthorized" };
    }

    await prisma.programExercise.delete({
      where: { id: programExerciseId },
    });

    revalidatePath(`/programs/${programExercise.programDay.programId}/day/${programExercise.programDayId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to remove exercise:", error);
    return { error: "Failed to remove exercise." };
  }
}

export async function updateProgramExercise(programExerciseId: string, data: { targetSets?: number; targetRepsMin?: number; targetRepsMax?: number; restSeconds?: number; sortOrder?: number }) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const programExercise = await prisma.programExercise.findUnique({
      where: { id: programExerciseId },
      include: { programDay: { include: { program: true } } },
    });

    if (!programExercise || programExercise.programDay.program.userId !== session.user.id) {
      return { error: "Unauthorized" };
    }

    await prisma.programExercise.update({
      where: { id: programExerciseId },
      data,
    });

    revalidatePath(`/programs/${programExercise.programDay.programId}/day/${programExercise.programDayId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to update exercise:", error);
    return { error: "Failed to update exercise." };
  }
}

export async function reorderExercises(dayId: string, orderedIds: string[]) {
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

    // Execute updates in a transaction
    // SECURITY FIX: Use updateMany to enforce that we only update exercises 
    // that belong to the validated dayId, preventing cross-program IDOR.
    await prisma.$transaction(
      orderedIds.map((id, index) => 
        prisma.programExercise.updateMany({
          where: { id, programDayId: dayId },
          data: { sortOrder: index },
        })
      )
    );

    revalidatePath(`/programs/${day.programId}/day/${dayId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to reorder exercises:", error);
    return { error: "Failed to reorder exercises." };
  }
}
