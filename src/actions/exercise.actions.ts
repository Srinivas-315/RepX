"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getExercises() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const exercises = await prisma.exercise.findMany({
      where: {
        OR: [
          { userId: null },
          { userId: session.user.id },
        ],
      },
      orderBy: {
        name: "asc",
      },
    });

    return { success: true, exercises };
  } catch (error) {
    console.error("Error loading exercises:", error);
    return { error: "Failed to load exercises." };
  }
}

export async function createCustomExercise(data: {
  name: string;
  primaryMuscle: string;
  secondaryMuscles?: string;
  category: string;
  isCompound: boolean;
  equipment?: string;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const existing = await prisma.exercise.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      return { error: "An exercise with this name already exists." };
    }

    const exercise = await prisma.exercise.create({
      data: {
        ...data,
        userId: session.user.id,
      },
    });

    revalidatePath("/exercises");
    return { success: true, exercise };
  } catch (error) {
    console.error("Failed to create custom exercise:", error);
    return { error: "Failed to create exercise." };
  }
}

export async function deleteCustomExercise(exerciseId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const exercise = await prisma.exercise.findUnique({
      where: { id: exerciseId },
    });

    if (!exercise || exercise.userId !== session.user.id) {
      return { error: "Unauthorized to delete this exercise or it doesn't exist." };
    }

    await prisma.exercise.delete({
      where: { id: exerciseId },
    });

    revalidatePath("/exercises");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete custom exercise:", error);
    return { error: "Failed to delete exercise. It might be used in a program." };
  }
}
