"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { evaluateProgress, calculateWorkoutVolume, getMaxWeight, getMaxReps, SetPerformance } from "@/lib/workout-utils";
import { getDayOfWeek } from "@/lib/utils";
import { evaluateAchievements } from "./achievements.actions";

/**
 * Creates the default PPL × 2 program for a user.
 */
export async function createDefaultProgram(userId: string) {
  const exercises = await prisma.exercise.findMany();
  if (exercises.length === 0) {
    throw new Error("Exercises not seeded in DB.");
  }
  
  const getExerciseId = (name: string) => {
    const ex = exercises.find((e) => e.name === name);
    if (!ex) throw new Error(`Exercise ${name} not found in DB.`);
    return ex.id;
  };

  const newProgram = await prisma.workoutProgram.create({
    data: {
      userId,
      name: "RepX PPL × 2",
      description: "Default Push/Pull/Legs 6-day split",
      isActive: true,
      days: {
        create: [
          {
            dayOfWeek: 0, // Monday
            name: "Pull (Back, Biceps)",
            exercises: {
              create: [
                { exerciseId: getExerciseId("Pull-Ups"), targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, sortOrder: 1 },
                { exerciseId: getExerciseId("Barbell Row"), targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, sortOrder: 2 },
                { exerciseId: getExerciseId("Lat Pulldown"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 3 },
                { exerciseId: getExerciseId("EZ-Bar Curl"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 4 },
                { exerciseId: getExerciseId("Hammer Curl"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 5 },
              ],
            },
          },
          {
            dayOfWeek: 1, // Tuesday
            name: "Push (Chest, Shoulders, Triceps)",
            exercises: {
              create: [
                { exerciseId: getExerciseId("Barbell Bench Press"), targetSets: 3, targetRepsMin: 5, targetRepsMax: 8, sortOrder: 1 },
                { exerciseId: getExerciseId("Incline Dumbbell Press"), targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, sortOrder: 2 },
                { exerciseId: getExerciseId("Seated Dumbbell Shoulder Press"), targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, sortOrder: 3 },
                { exerciseId: getExerciseId("Cable Lateral Raise"), targetSets: 3, targetRepsMin: 12, targetRepsMax: 15, sortOrder: 4 },
                { exerciseId: getExerciseId("Cable Triceps Pushdown"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 5 },
              ],
            },
          },
          {
            dayOfWeek: 2, // Wednesday
            name: "Legs (Quads, Hams, Calves)",
            exercises: {
              create: [
                { exerciseId: getExerciseId("Back Squat"), targetSets: 3, targetRepsMin: 5, targetRepsMax: 8, sortOrder: 1 },
                { exerciseId: getExerciseId("Romanian Deadlift"), targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, sortOrder: 2 },
                { exerciseId: getExerciseId("Leg Press"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 3 },
                { exerciseId: getExerciseId("Leg Extension"), targetSets: 3, targetRepsMin: 12, targetRepsMax: 15, sortOrder: 4 },
                { exerciseId: getExerciseId("Seated Calf Raise"), targetSets: 4, targetRepsMin: 15, targetRepsMax: 20, sortOrder: 5 },
              ],
            },
          },
          {
            dayOfWeek: 3, // Thursday
            name: "Pull (Back, Biceps)",
            exercises: {
              create: [
                { exerciseId: getExerciseId("One-Arm Dumbbell Row"), targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, sortOrder: 1 },
                { exerciseId: getExerciseId("Seated Cable Row"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 2 },
                { exerciseId: getExerciseId("Straight-Arm Pulldown"), targetSets: 3, targetRepsMin: 12, targetRepsMax: 15, sortOrder: 3 },
                { exerciseId: getExerciseId("Incline Dumbbell Curl"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 4 },
                { exerciseId: getExerciseId("Preacher Curl"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 5 },
              ],
            },
          },
          {
            dayOfWeek: 4, // Friday
            name: "Push (Chest, Shoulders, Triceps)",
            exercises: {
              create: [
                { exerciseId: getExerciseId("Incline Barbell Press"), targetSets: 3, targetRepsMin: 5, targetRepsMax: 8, sortOrder: 1 },
                { exerciseId: getExerciseId("Machine Chest Press"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 2 },
                { exerciseId: getExerciseId("Dumbbell Lateral Raise"), targetSets: 4, targetRepsMin: 12, targetRepsMax: 15, sortOrder: 3 },
                { exerciseId: getExerciseId("Reverse Pec Deck"), targetSets: 3, targetRepsMin: 12, targetRepsMax: 15, sortOrder: 4 },
                { exerciseId: getExerciseId("Overhead Triceps Extension"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 5 },
              ],
            },
          },
          {
            dayOfWeek: 5, // Saturday
            name: "Legs (Quads, Hams, Calves)",
            exercises: {
              create: [
                { exerciseId: getExerciseId("Hack Squat"), targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, sortOrder: 1 },
                { exerciseId: getExerciseId("Bulgarian Split Squat"), targetSets: 3, targetRepsMin: 8, targetRepsMax: 12, sortOrder: 2 },
                { exerciseId: getExerciseId("Lying Leg Curl"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 15, sortOrder: 3 },
                { exerciseId: getExerciseId("Standing Calf Raise"), targetSets: 4, targetRepsMin: 15, targetRepsMax: 20, sortOrder: 4 },
                { exerciseId: getExerciseId("Hanging Leg Raise"), targetSets: 3, targetRepsMin: 10, targetRepsMax: 20, sortOrder: 5 },
              ],
            },
          },
          {
            dayOfWeek: 6, // Sunday
            name: "Rest Day",
            isRestDay: true,
          }
        ],
      },
    }
  });

  return newProgram;
}

/**
 * Gets today's scheduled workout for the logged-in user based on their active program.
 */
export async function getTodayWorkout() {
  const session = await auth();
  const userId = session?.user?.id;
  
  if (!userId) {
    return { error: "Unauthorized" };
  }

  const currentDayOfWeek = getDayOfWeek(); // 0-6

  try {
    // 1. Get active program
    let activeProgram = await prisma.workoutProgram.findFirst({
      where: { userId, isActive: true },
      include: {
        days: {
          where: { dayOfWeek: currentDayOfWeek },
          include: {
            exercises: {
              orderBy: { sortOrder: "asc" },
              include: { exercise: true },
            },
          },
        },
      },
    });

    if (!activeProgram) {
      // Auto-assign PPL x 2 program as fallback
      // First verify the user actually exists in the DB (in case of wiped DB/stale JWT)
      const dbUser = await prisma.user.findUnique({ where: { id: userId } });
      if (!dbUser) {
        return { error: "User session is stale (database was reset). Please log out and log in or register again." };
      }

      await createDefaultProgram(userId);
      
      // Re-fetch the program we just created
      activeProgram = await prisma.workoutProgram.findFirst({
        where: { userId, isActive: true },
        include: {
          days: {
            where: { dayOfWeek: currentDayOfWeek },
            include: {
              exercises: {
                orderBy: { sortOrder: "asc" },
                include: { exercise: true },
              },
            },
          },
        },
      });
      
      if (!activeProgram) {
        return { error: "No active workout program found and fallback failed." };
      }
    }

    const todayDay = activeProgram.days[0];
    if (!todayDay) {
      return { error: "No workout scheduled for today." };
    }

    // 2. Format the response
    return {
      success: true,
      programName: activeProgram.name,
      programDay: {
        id: todayDay.id,
        programId: activeProgram.id,
        name: todayDay.name,
        emphasis: todayDay.emphasis,
        isRestDay: todayDay.isRestDay,
        exercises: todayDay.exercises,
      },
    };
  } catch (error) {
    console.error("Failed to get today's workout:", error);
    return { error: "Failed to fetch workout." };
  }
}

/**
 * Retrieves any in-progress workout session for the user.
 */
export async function getInProgressSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const inProgress = await prisma.workoutSession.findFirst({
      where: {
        userId: session.user.id,
        status: "in_progress",
      },
      include: {
        programDay: {
          include: {
            exercises: true,
          }
        },
        exerciseLogs: {
          include: {
            sets: true,
          }
        }
      },
      orderBy: {
        startedAt: "desc",
      }
    });

    if (!inProgress) {
      return { success: true, session: null };
    }

    return { success: true, session: inProgress };
  } catch (error) {
    console.error("Failed to fetch in-progress session:", error);
    return { error: "Failed to fetch session." };
  }
}

/**
 * Starts a new workout session for a given ProgramDay.
 */
export async function startWorkoutSession(programDayId: string, forceNew: boolean = false) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    // SECURITY FIX: Verify the programDay actually belongs to this user
    const programDay = await prisma.programDay.findUnique({
      where: { id: programDayId },
      include: { program: true }
    });

    if (!programDay || programDay.program.userId !== session.user.id) {
      return { error: "Unauthorized or invalid program day" };
    }

    if (!forceNew) {
      const existingInProgress = await prisma.workoutSession.findFirst({
        where: {
          userId: session.user.id,
          status: "in_progress",
        }
      });
      
      if (existingInProgress) {
        return { 
          error: "You already have an in-progress workout session.", 
          existingSessionId: existingInProgress.id 
        };
      }
    } else {
      // If forceNew is true, we could optionally mark existing in-progress as 'skipped' or 'abandoned'
      // But for safety let's just create a new one. Often it's best to mark old ones as 'abandoned' 
      // so they don't clog up the DB or logic, but standard behavior here is fine.
      await prisma.workoutSession.updateMany({
        where: {
          userId: session.user.id,
          status: "in_progress",
        },
        data: {
          status: "skipped", // Mark old unfinished ones as skipped
        }
      });
    }

    const newSession = await prisma.workoutSession.create({
      data: {
        userId: session.user.id,
        programDayId,
        status: "in_progress",
      },
    });

    return { success: true, sessionId: newSession.id };
  } catch (error) {
    console.error("Failed to start session:", error);
    return { error: "Failed to start workout session." };
  }
}

/**
 * Logs a single set for an exercise in a session.
 */
export async function logSet({
  sessionId,
  exerciseId,
  programExerciseId,
  setNumber,
  weightKg,
  reps,
  rir,
  isWarmup,
}: {
  sessionId: string;
  exerciseId: string;
  programExerciseId?: string;
  setNumber: number;
  weightKg?: number;
  reps?: number;
  rir?: number;
  isWarmup: boolean;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const sessionDoc = await prisma.workoutSession.findUnique({
      where: { id: sessionId },
    });

    if (!sessionDoc || sessionDoc.userId !== session.user.id) {
      return { error: "Unauthorized or session not found" };
    }

    // SECURITY FIX: Verify exercise exists and is accessible by the user (either global or theirs)
    const exercise = await prisma.exercise.findFirst({
      where: {
        id: exerciseId,
        OR: [{ userId: null }, { userId: session.user.id }]
      }
    });

    if (!exercise) {
      return { error: "Exercise not found or unauthorized" };
    }

    // Upsert the ExerciseLog first (if it doesn't exist for this session + exercise)
    // Prisma doesn't have a unique constraint on [sessionId, exerciseId] natively in our schema,
    // so we use findFirst + create to simulate upsert since we don't have a unique ID yet.
    let exerciseLog = await prisma.exerciseLog.findFirst({
      where: { sessionId, exerciseId },
    });

    if (!exerciseLog) {
      exerciseLog = await prisma.exerciseLog.create({
        data: {
          sessionId,
          exerciseId,
          programExerciseId,
        },
      });
    }

    // Upsert the SetLog
    const setLog = await prisma.setLog.upsert({
      where: {
        exerciseLogId_setNumber: {
          exerciseLogId: exerciseLog.id,
          setNumber,
        },
      },
      update: {
        weightKg,
        reps,
        rir,
        isWarmup,
      },
      create: {
        exerciseLogId: exerciseLog.id,
        setNumber,
        weightKg,
        reps,
        rir,
        isWarmup,
      },
    });

    return { success: true, setLog };
  } catch (error) {
    console.error("Failed to log set:", error);
    return { error: "Failed to log set." };
  }
}

/**
 * Finishes a workout session and returns summary data.
 */
export async function finishWorkoutSession(
  sessionId: string,
  durationSeconds: number,
  notes?: string
) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const sessionToComplete = await prisma.workoutSession.findUnique({
      where: { id: sessionId },
    });
    
    if (!sessionToComplete || sessionToComplete.userId !== session.user.id) {
      return { error: "Unauthorized or session not found" };
    }

    const completedSession = await prisma.workoutSession.update({
      where: { id: sessionId },
      data: {
        status: "completed",
        completedAt: new Date(),
        durationSeconds,
        notes,
      },
      include: {
        programDay: {
          include: {
            exercises: true,
          },
        },
        exerciseLogs: {
          include: {
            sets: true,
            exercise: true,
          },
        },
      },
    });

    // Calculate summary and PRs
    let totalSets = 0;
    let totalReps = 0;
    let totalVolume = 0;

    const brokenPRs: Array<{
      exerciseName: string;
      recordType: string;
      value: number;
      previousValue?: number;
    }> = [];
    const exerciseSummaries: Array<{
      exerciseName: string;
      progressStatus: string;
      volume: number;
      sets: number;
    }> = [];

    for (const log of completedSession.exerciseLogs) {
      const workingSets = log.sets.filter((s) => !s.isWarmup && s.reps && s.weightKg);
      if (workingSets.length === 0) continue;

      // Stats for this exercise in this session
      const setPerformances: SetPerformance[] = workingSets.map(s => ({ weight: s.weightKg!, reps: s.reps! }));
      
      const logSets = workingSets.length;
      const logReps = workingSets.reduce((sum, s) => sum + s.reps!, 0);
      const logVolume = calculateWorkoutVolume(setPerformances);
      const logMaxWeight = getMaxWeight(setPerformances);
      const logMaxReps = getMaxReps(setPerformances);
      
      totalSets += logSets;
      totalReps += logReps;
      totalVolume += logVolume;

      // Est 1RM using Epley formula: W * (1 + R/30)
      // Find the set that gives the highest 1RM
      let logEstimated1RM = 0;
      for (const s of setPerformances) {
        const e1rm = s.weight * (1 + s.reps / 30);
        if (e1rm > logEstimated1RM) logEstimated1RM = e1rm;
      }

      // Check PRs
      const recordTypes = [
        { type: "best_weight", value: logMaxWeight },
        { type: "best_reps", value: logMaxReps },
        { type: "best_volume", value: logVolume },
        { type: "estimated_1rm", value: logEstimated1RM },
      ];

      for (const rt of recordTypes) {
        if (rt.value <= 0) continue;

        const existingPr = await prisma.personalRecord.findUnique({
          where: {
            userId_exerciseId_recordType: {
              userId: session.user.id,
              exerciseId: log.exerciseId,
              recordType: rt.type,
            }
          }
        });

        if (!existingPr || rt.value > existingPr.value) {
          await prisma.personalRecord.upsert({
            where: {
              userId_exerciseId_recordType: {
                userId: session.user.id,
                exerciseId: log.exerciseId,
                recordType: rt.type,
              }
            },
            update: {
              value: rt.value,
              achievedAt: new Date(),
              sessionId: completedSession.id,
            },
            create: {
              userId: session.user.id,
              exerciseId: log.exerciseId,
              recordType: rt.type,
              value: rt.value,
              sessionId: completedSession.id,
            }
          });

          brokenPRs.push({
            exerciseName: log.exercise.name,
            recordType: rt.type,
            value: rt.value,
            previousValue: existingPr?.value
          });
        }
      }

      // Evaluate Progress
      // Get previous performance
      const prevLog = await prisma.exerciseLog.findFirst({
        where: {
          exerciseId: log.exerciseId,
          sessionId: { not: completedSession.id },
          session: { userId: session.user.id, status: "completed" },
        },
        orderBy: { session: { completedAt: "desc" } },
        include: { sets: true }
      });

      const prevSets: SetPerformance[] = prevLog 
        ? prevLog.sets.filter(s => !s.isWarmup && s.reps && s.weightKg).map(s => ({ weight: s.weightKg!, reps: s.reps! }))
        : [];

      const programExercise = completedSession.programDay?.exercises.find(pe => pe.id === log.programExerciseId);
      const targetRepsMax = programExercise ? programExercise.targetRepsMax : 12;

      const progressStatus = evaluateProgress(prevSets, setPerformances, targetRepsMax);
      
      exerciseSummaries.push({
        exerciseName: log.exercise.name,
        progressStatus,
        volume: logVolume,
        sets: logSets,
      });
    }

    // Evaluate achievements
    const newlyUnlockedAchievements = await evaluateAchievements(session.user.id);

    return {
      success: true,
      summary: {
        durationSeconds,
        totalSets,
        totalReps,
        totalVolume,
        exercisesCompleted: completedSession.exerciseLogs.length,
        exerciseSummaries,
        brokenPRs,
        newlyUnlockedAchievements,
      },
    };
  } catch (error) {
    console.error("Failed to finish session:", error);
    return { error: "Failed to finish workout." };
  }
}

/**
 * Retrieves the most recent performance for an exercise by this user.
 */
export async function getPreviousPerformance(exerciseId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  try {
    const lastLog = await prisma.exerciseLog.findFirst({
      where: {
        exerciseId,
        session: {
          userId: session.user.id,
          status: "completed",
        },
      },
      orderBy: {
        session: {
          completedAt: "desc",
        },
      },
      include: {
        sets: {
          orderBy: { setNumber: "asc" },
        },
        session: {
          select: { completedAt: true },
        },
      },
    });

    if (!lastLog) {
      return { success: true, data: null };
    }

    return { success: true, data: lastLog };
  } catch (error) {
    console.error("Failed to fetch previous performance:", error);
    return { error: "Failed to fetch previous performance." };
  }
}
