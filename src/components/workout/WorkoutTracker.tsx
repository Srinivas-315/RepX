"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ExerciseLogger } from "./ExerciseLogger";
import { RestTimer } from "./RestTimer";
import { WorkoutSummary } from "./WorkoutSummary";
import { finishWorkoutSession } from "@/actions/workout.actions";
import { Button } from "@/components/ui/Button";
import styles from "./workout.module.css";

type WorkoutTrackerProps = {
  sessionId: string;
  programDay: {
    id: string;
    name: string | null;
    exercises: Array<{
      id: string;
      exercise: { id: string; name: string; primaryMuscle: string };
      targetSets: number;
      targetRepsMin: number;
      targetRepsMax: number;
      restSeconds: number;
    }>;
  };
  exerciseLogs?: Array<{ id: string; programExerciseId: string | null; exerciseId: string; sets: Array<{id: string; weightKg: number | null; reps: number | null; rir: number | null; isWarmup: boolean; setNumber: number}> }>;
  startedAt?: Date; // Original start time
};

export function WorkoutTracker({ sessionId, programDay, exerciseLogs = [], startedAt }: WorkoutTrackerProps) {
  const router = useRouter();
  
  // State for active workout
  const [startTime] = useState<Date>(startedAt ? new Date(startedAt) : new Date());
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [summaryData, setSummaryData] = useState<{
    durationSeconds: number;
    totalSets: number;
    totalReps: number;
    totalVolume: number;
    exercisesCompleted: number;
    brokenPRs?: { exerciseName: string; recordType: string; value: number; previousValue?: number | undefined; }[];
    exerciseSummaries?: { exerciseName: string; progressStatus: string; volume: number; sets: number; }[];
    newlyUnlockedAchievements?: { type: string; id: string; }[];
  } | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isConfirmingFinish, setIsConfirmingFinish] = useState(false);

  // Rest Timer State
  const [isResting, setIsResting] = useState(false);
  const [restSecondsRemaining, setRestSecondsRemaining] = useState(0);
  const [initialRestSeconds, setInitialRestSeconds] = useState(90);

  // Update duration every second
  useEffect(() => {
    if (isFinished) return;
    
    const interval = setInterval(() => {
      const calcDuration = () => Math.floor((new Date().getTime() - startTime.getTime()) / 1000);
      setDurationSeconds(Math.max(0, calcDuration()));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, isFinished]);

  // Handle rest timer countdown
  useEffect(() => {
    if (!isResting) return;
    
    const interval = setInterval(() => {
      setRestSecondsRemaining((prev) => {
        if (prev <= 1) {
          setIsResting(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isResting]);

  const startRest = (seconds: number) => {
    setInitialRestSeconds(seconds);
    setRestSecondsRemaining(seconds);
    setIsResting(true);
  };

  const handleFinishWorkout = async () => {
    if (!isConfirmingFinish) {
      setIsConfirmingFinish(true);
      // Auto-cancel confirmation after 3 seconds
      setTimeout(() => {
        setIsConfirmingFinish(false);
      }, 3000);
      return;
    }
    
    setIsFinishing(true);
    const result = await finishWorkoutSession(sessionId, durationSeconds);
    
    if (result.success && result.summary) {
      setSummaryData(result.summary);
      setIsFinished(true);
    } else {
      alert("Failed to finish workout.");
    }
    setIsFinishing(false);
  };

  if (isFinished && summaryData) {
    return <WorkoutSummary summary={summaryData} onGoHome={() => router.push("/dashboard")} />;
  }

  return (
    <div className={styles.trackerContainer}>
      <header className={styles.stickyHeader}>
        <div>
          <h1 className={styles.workoutName}>{programDay.name}</h1>
          <div className={styles.timer}>
            {Math.floor(durationSeconds / 60)}:{(durationSeconds % 60).toString().padStart(2, "0")}
          </div>
        </div>
        <Button 
          size="sm" 
          variant={isConfirmingFinish ? "danger" : "primary"} 
          onClick={handleFinishWorkout} 
          isLoading={isFinishing}
        >
          {isConfirmingFinish ? "Confirm Finish" : "Finish"}
        </Button>
      </header>

      <div className={styles.exerciseList}>
        {programDay.exercises.map((pe: WorkoutTrackerProps["programDay"]["exercises"][0]) => {
          const log = exerciseLogs.find((l) => l.exerciseId === pe.exercise.id);
          return (
            <ExerciseLogger
              key={pe.id}
              sessionId={sessionId}
              programExercise={pe}
              currentLog={log}
              onSetCompleted={() => startRest(pe.restSeconds)}
            />
          );
        })}
      </div>

      {isResting && (
        <RestTimer
          remaining={restSecondsRemaining}
          total={initialRestSeconds}
          onSkip={() => setIsResting(false)}
          onAdd30={() => setRestSecondsRemaining((prev) => prev + 30)}
          onSub30={() => setRestSecondsRemaining((prev) => Math.max(1, prev - 30))}
        />
      )}
    </div>
  );
}
