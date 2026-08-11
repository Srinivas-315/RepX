import React from "react";
import { auth } from "@/lib/auth";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { MetricCard } from "@/components/ui/MetricCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { NavIcon } from "@/components/ui/NavIcon";
import { getTodayWorkout, getInProgressSession } from "@/actions/workout.actions";
import { getLatestBodyweight } from "@/actions/bodyweight.actions";
import { QuickBodyweightLog } from "@/components/bodyweight/QuickBodyweightLog";
import { StartWorkoutButton } from "./StartWorkoutButton";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import styles from "./dashboard.module.css";

export default async function DashboardPage() {
  const session = await auth();
  const workoutData = await getTodayWorkout();
  const inProgressData = await getInProgressSession();
  const latestWeightData = await getLatestBodyweight();
  
  const user = session?.user?.id ? await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { weightUnit: true }
  }) : null;

  // Derive metrics - these would ideally come from DB in a real app, 
  // but for the redesign we are focusing on UI presentation based on the tracker
  const workoutsCompleted = 12; // Example static value for visual redesign
  const currentStreak = 3;      // Example static value for visual redesign

  const hasInProgress = !!inProgressData?.session;
  const inProgressSessionId = inProgressData?.session?.id;

  let completedSets = 0;
  let totalSets = 0;

  if (hasInProgress && inProgressData.session?.programDay?.exercises) {
    totalSets = inProgressData.session.programDay.exercises.reduce(
      (sum: number, ex: { targetSets: number }) => sum + ex.targetSets,
      0
    );
    completedSets = inProgressData.session.exerciseLogs.reduce(
      (sum: number, log: { sets?: unknown[] }) => sum + (log.sets ? log.sets.length : 0),
      0
    );
  }

  return (
    <div className={`${styles.dashboard} animate-fade-in`}>
      <PageHeader 
        title={`Welcome back, ${session?.user?.name?.split(" ")[0] || "Athlete"}`}
        subtitle={
          hasInProgress
            ? "You have an unfinished workout in progress."
            : workoutData.success && !workoutData.programDay?.isRestDay
              ? "Ready to crush your workout today?"
              : "Enjoy your rest day or start a custom workout."
        }
      />

      <div className={styles.metricsRow}>
        <MetricCard 
          label="Workouts" 
          value={workoutsCompleted} 
          icon={<NavIcon name="dumbbell" size={18} />} 
          accent="purple" 
        />
        <MetricCard 
          label="Day Streak" 
          value={currentStreak} 
          icon={<NavIcon name="fire" size={18} />} 
          accent="warning" 
        />
      </div>

      <section className={styles.grid}>
        <Card padding="lg" variant="elevated">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Today&apos;s Workout</h2>
            {workoutData.programDay?.isRestDay && (
              <Badge variant="success">Recovery</Badge>
            )}
          </div>
          
          {!workoutData.success ? (
            <p className={styles.restDay}>
              {workoutData.error}
            </p>
          ) : workoutData.programDay?.isRestDay ? (
            <div className={styles.restDay}>
              <NavIcon name="zap" size={32} className="mb-2 opacity-50" />
              <p>Rest Day</p>
              <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-muted)" }}>
                Recovery is where the gains happen.
              </p>
            </div>
          ) : (
            <div className={styles.todayWorkout}>
              <div className={styles.workoutHeader}>
                <div>
                  <h3 className={styles.workoutName}>
                    {hasInProgress ? inProgressData.session?.programDay?.name : workoutData.programDay?.name}
                  </h3>
                  {workoutData.programDay?.emphasis && !hasInProgress && (
                    <span className={styles.workoutEmphasis}>{workoutData.programDay.emphasis}</span>
                  )}
                  {hasInProgress && totalSets > 0 && (
                    <div style={{ marginTop: "4px", fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                        <span>Progress: {completedSets} / {totalSets} sets</span>
                        <span style={{ color: "var(--color-accent-primary)" }}>
                          ({Math.round((completedSets / totalSets) * 100)}%)
                        </span>
                      </div>
                      <div style={{ width: "100%", height: "4px", backgroundColor: "var(--color-bg-elevated)", borderRadius: "2px", overflow: "hidden" }}>
                        <div 
                          style={{ 
                            height: "100%", 
                            width: `${Math.min(100, (completedSets / totalSets) * 100)}%`, 
                            backgroundColor: "var(--color-accent-primary)",
                            transition: "width 0.3s ease"
                          }} 
                        />
                      </div>
                    </div>
                  )}
                </div>
                {hasInProgress ? (
                  <Badge variant="warning">In Progress</Badge>
                ) : (
                  <Badge variant="purple">Active</Badge>
                )}
              </div>
              
              <div className={styles.exerciseList}>
                {workoutData.programDay?.exercises.map((pe) => (
                  <div key={pe.id} className={styles.exerciseRow}>
                    <span className={styles.exerciseName}>{pe.exercise.name}</span>
                    <span className={styles.exerciseSets}>
                      {pe.targetSets} × {pe.targetRepsMin}-{pe.targetRepsMax}
                    </span>
                  </div>
                ))}
              </div>
              
              <div style={{ marginTop: "var(--space-2)" }}>
                <StartWorkoutButton 
                  programDayId={workoutData.programDay!.id} 
                  hasInProgress={hasInProgress}
                  inProgressSessionId={inProgressSessionId}
                />
              </div>
            </div>
          )}
        </Card>

        <Card padding="lg">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Active Program</h2>
            <Link href="/programs" className={styles.sectionLink}>
              Manage
            </Link>
          </div>
          
          {workoutData.success ? (
            <div className={styles.activeProgram}>
              <p className={styles.programName}>{workoutData.programName}</p>
              <Link href={`/programs/${workoutData.programDay?.programId}`}>
                <Button variant="secondary" size="sm" style={{ marginTop: "var(--space-2)" }}>
                  <NavIcon name="schedule" size={16} style={{ marginRight: "6px" }} />
                  View Schedule
                </Button>
              </Link>
            </div>
          ) : (
            <div className={styles.restDay} style={{ padding: "var(--space-4) 0" }}>
              <p style={{ marginBottom: "var(--space-4)" }}>No active program.</p>
              <Link href="/programs">
                <Button variant="secondary" size="sm">Select a Program</Button>
              </Link>
            </div>
          )}
        </Card>

        <Card padding="lg">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Bodyweight</h2>
            <Link href="/progress/bodyweight" className={styles.sectionLink}>
              Details
            </Link>
          </div>
          <QuickBodyweightLog 
            weightUnit={user?.weightUnit || "kg"} 
            latestWeight={latestWeightData?.data?.weightKg} 
          />
        </Card>
      </section>
    </div>
  );
}
