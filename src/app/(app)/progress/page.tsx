import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ProgressCharts } from "@/components/workout/ProgressCharts";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export default async function ProgressPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  // 1. Fetch completed sessions for weekly volume
  const sessions = await prisma.workoutSession.findMany({
    where: {
      userId: session.user.id,
      status: "completed",
    },
    include: {
      exerciseLogs: {
        include: {
          sets: true,
          exercise: true,
        },
      },
    },
    orderBy: {
      completedAt: "asc",
    },
  });

  // Calculate progression data
  const workoutHistory: Array<{ date: string; dateStr: string; volume: number }> = [];
  const exerciseProgress: Record<string, { date: string; maxWeight: number; volume: number; name: string }[]> = {};
  const muscleVolume: Record<string, { totalVolume: number; totalSets: number }> = {};

  sessions.forEach((sess) => {
    if (!sess.completedAt) return;
    const dateStr = sess.completedAt.toISOString().split("T")[0];
    
    let dailyVolume = 0;

    sess.exerciseLogs.forEach((log) => {
      const workingSets = log.sets.filter((s) => !s.isWarmup && s.reps && s.weightKg);
      if (workingSets.length === 0) return;

      let logMaxWeight = 0;
      let logVolume = 0;
      const logSets = workingSets.length;

      workingSets.forEach((s) => {
        logVolume += s.weightKg! * s.reps!;
        if (s.weightKg! > logMaxWeight) logMaxWeight = s.weightKg!;
      });

      dailyVolume += logVolume;

      // Track by exercise
      if (!exerciseProgress[log.exerciseId]) {
        exerciseProgress[log.exerciseId] = [];
      }
      exerciseProgress[log.exerciseId].push({
        date: dateStr,
        name: log.exercise.name,
        maxWeight: logMaxWeight,
        volume: logVolume,
      });

      // Track by muscle group
      const targetMuscle = log.exercise.primaryMuscle;
      if (!muscleVolume[targetMuscle]) {
        muscleVolume[targetMuscle] = { totalVolume: 0, totalSets: 0 };
      }
      muscleVolume[targetMuscle].totalVolume += logVolume;
      muscleVolume[targetMuscle].totalSets += logSets;
    });

    workoutHistory.push({
      date: dateStr,
      dateStr: dateStr,
      volume: dailyVolume,
    });
  });

  // Convert muscleVolume to array for recharts
  const muscleChartData = Object.entries(muscleVolume).map(([muscle, data]) => ({
    muscle,
    volume: data.totalVolume,
    sets: data.totalSets,
  })).sort((a, b) => b.volume - a.volume);

  return (
    <div style={{ padding: "var(--space-4)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-6)" }}>
        <Link href="/progress" style={{ 
          padding: "var(--space-2) var(--space-4)", 
          borderRadius: "var(--radius-full)", 
          backgroundColor: "var(--color-accent-primary)",
          color: "white",
          textDecoration: "none",
          fontSize: "var(--font-size-sm)",
          fontWeight: "500"
        }}>
          Workouts
        </Link>
        <Link href="/progress/bodyweight" style={{ 
          padding: "var(--space-2) var(--space-4)", 
          borderRadius: "var(--radius-full)", 
          backgroundColor: "var(--color-bg-card)",
          color: "var(--color-text-secondary)",
          textDecoration: "none",
          border: "1px solid var(--color-border)",
          fontSize: "var(--font-size-sm)",
          fontWeight: "500"
        }}>
          Bodyweight
        </Link>
      </div>

      <PageHeader 
        title="Progress Dashboard" 
        subtitle="Track your overload and volume over time."
      />

      {sessions.length === 0 ? (
        <EmptyState
          icon="activity"
          title="No Data Yet"
          description="Complete some workouts to see your progress!"
          action={
            <Link href="/dashboard">
              <Button variant="primary">Go to Dashboard</Button>
            </Link>
          }
        />
      ) : (
        <ProgressCharts 
          workoutHistory={workoutHistory}
          exerciseProgress={exerciseProgress}
          muscleChartData={muscleChartData}
        />
      )}
    </div>
  );
}
