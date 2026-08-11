"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

import { ACHIEVEMENT_TYPES } from "@/lib/achievements";

/**
 * Gets all achievements for the logged-in user.
 */
export async function getUserAchievements() {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Unauthorized" };

  try {
    const unlocked = await prisma.userAchievement.findMany({
      where: { userId: session.user.id },
      orderBy: { achievedAt: "desc" }
    });

    return { success: true, achievements: unlocked };
  } catch (error) {
    console.error("Failed to fetch achievements:", error);
    return { success: false, error: "Failed to fetch achievements." };
  }
}
import { UserAchievement } from "@prisma/client";

/**
 * Evaluates conditions and unlocks achievements for the user.
 * Returns any newly unlocked achievements.
 */
export async function evaluateAchievements(userId: string) {
  try {
    const newlyUnlocked: UserAchievement[] = [];

    // 1. Fetch user's existing achievements to avoid re-unlocking
    const existing = await prisma.userAchievement.findMany({
      where: { userId },
      select: { type: true }
    });
    const existingTypes = new Set(existing.map(a => a.type));

    // Helper to award achievement
    const award = async (type: string) => {
      if (!existingTypes.has(type)) {
        const ach = await prisma.userAchievement.create({
          data: { userId, type }
        });
        newlyUnlocked.push(ach);
        existingTypes.add(type);
      }
    };

    // 2. Workouts Count
    const workoutsCount = await prisma.workoutSession.count({
      where: { userId, status: "completed" }
    });

    if (workoutsCount >= 1) await award(ACHIEVEMENT_TYPES.FIRST_WORKOUT);
    if (workoutsCount >= 10) await award(ACHIEVEMENT_TYPES.WORKOUTS_10);
    if (workoutsCount >= 25) await award(ACHIEVEMENT_TYPES.WORKOUTS_25);
    if (workoutsCount >= 50) await award(ACHIEVEMENT_TYPES.WORKOUTS_50);

    // 3. PRs Count
    const prsCount = await prisma.personalRecord.count({
      where: { userId }
    });

    if (prsCount >= 1) await award(ACHIEVEMENT_TYPES.FIRST_PR);
    if (prsCount >= 5) await award(ACHIEVEMENT_TYPES.PRS_5);
    if (prsCount >= 10) await award(ACHIEVEMENT_TYPES.PRS_10);

    // 4. Total Volume
    // Calculate volume: sum of (weight * reps) for all working sets
    const allSets = await prisma.setLog.findMany({
      where: {
        isWarmup: false,
        reps: { not: null },
        weightKg: { not: null },
        exerciseLog: {
          session: {
            userId,
            status: "completed"
          }
        }
      },
      select: {
        reps: true,
        weightKg: true,
      }
    });

    let totalVolume = 0;
    for (const s of allSets) {
      if (s.reps && s.weightKg) {
        totalVolume += (s.reps * s.weightKg);
      }
    }

    if (totalVolume >= 10000) await award(ACHIEVEMENT_TYPES.VOLUME_10K);
    if (totalVolume >= 50000) await award(ACHIEVEMENT_TYPES.VOLUME_50K);
    if (totalVolume >= 100000) await award(ACHIEVEMENT_TYPES.VOLUME_100K);

    // 5. Streaks
    // Fetch all completed workout dates to calculate streak
    const completedSessions = await prisma.workoutSession.findMany({
      where: { userId, status: "completed" },
      select: { completedAt: true },
      orderBy: { completedAt: "desc" }
    });

    if (completedSessions.length > 0) {
      // Calculate current streak
      let currentStreak = 1;
      let lastDate = new Date(completedSessions[0].completedAt!);
      lastDate.setHours(0, 0, 0, 0);

      for (let i = 1; i < completedSessions.length; i++) {
        const sessionDate = new Date(completedSessions[i].completedAt!);
        sessionDate.setHours(0, 0, 0, 0);
        
        const diffTime = Math.abs(lastDate.getTime() - sessionDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        
        if (diffDays === 1) {
          currentStreak++;
          lastDate = sessionDate;
        } else if (diffDays === 0) {
          // Same day, ignore
          continue;
        } else {
          // Break in streak
          break;
        }
      }

      if (currentStreak >= 3) await award(ACHIEVEMENT_TYPES.STREAK_3_DAY);
      if (currentStreak >= 7) await award(ACHIEVEMENT_TYPES.STREAK_7_DAY);
    }

    return newlyUnlocked;
  } catch (error) {
    console.error("Error evaluating achievements:", error);
    return [];
  }
}
