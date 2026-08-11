"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

import { redirect } from "next/navigation";

export async function getProfile() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      timezone: true,
      weightUnit: true,
      theme: true,
      notificationsEnabled: true,
      reminderTime: true,
      createdAt: true,
    },
  });

  if (!user) throw new Error("User not found");
  return user;
}

export async function updateProfile(data: {
  name?: string;
  timezone?: string;
  weightUnit?: string;
  theme?: string;
  notificationsEnabled?: boolean;
  reminderTime?: string | null;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  // Filter out undefined fields to only update what was provided
  const updateData: Partial<typeof data> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.timezone !== undefined) updateData.timezone = data.timezone;
  if (data.weightUnit !== undefined) updateData.weightUnit = data.weightUnit;
  if (data.theme !== undefined) updateData.theme = data.theme;
  if (data.notificationsEnabled !== undefined) updateData.notificationsEnabled = data.notificationsEnabled;
  if (data.reminderTime !== undefined) updateData.reminderTime = data.reminderTime;

  await prisma.user.update({
    where: { id: session.user.id },
    data: updateData,
  });

  return { success: true };
}
