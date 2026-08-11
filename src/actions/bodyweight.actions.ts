"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function logBodyweight(dateStr: string, weightKg: number, notes?: string) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Unauthorized" };

  try {
    const date = new Date(dateStr);
    
    // Check if record exists for this date
    const existing = await prisma.bodyweightRecord.findUnique({
      where: {
        userId_date: {
          userId: session.user.id,
          date: date,
        }
      }
    });

    if (existing) {
      await prisma.bodyweightRecord.update({
        where: { id: existing.id },
        data: { weightKg, notes }
      });
    } else {
      await prisma.bodyweightRecord.create({
        data: {
          userId: session.user.id,
          weightKg,
          date,
          notes,
        }
      });
    }

    revalidatePath("/progress/bodyweight");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to log bodyweight:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

export async function deleteBodyweight(id: string) {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Unauthorized" };

  try {
    const record = await prisma.bodyweightRecord.findUnique({ where: { id } });
    if (!record || record.userId !== session.user.id) {
      return { success: false, error: "Record not found or unauthorized" };
    }

    await prisma.bodyweightRecord.delete({ where: { id } });
    revalidatePath("/progress/bodyweight");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete bodyweight:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}

export async function getBodyweightHistory() {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Unauthorized", data: [] };

  try {
    const records = await prisma.bodyweightRecord.findMany({
      where: { userId: session.user.id },
      orderBy: { date: 'desc' },
    });
    return { success: true, data: records };
  } catch (error) {
    console.error("Failed to fetch bodyweight history:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error", data: [] };
  }
}

export async function getLatestBodyweight() {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Unauthorized", data: null };

  try {
    const record = await prisma.bodyweightRecord.findFirst({
      where: { userId: session.user.id },
      orderBy: { date: 'desc' },
    });
    return { success: true, data: record };
  } catch (error) {
    console.error("Failed to fetch latest bodyweight:", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error", data: null };
  }
}
