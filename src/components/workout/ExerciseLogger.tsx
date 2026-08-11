import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { SetRow } from "./SetRow";
import { getPreviousPerformance } from "@/actions/workout.actions";
import { evaluateProgress, SetPerformance } from "@/lib/workout-utils";
import styles from "./workout.module.css";

type ExerciseLoggerProps = {
  sessionId: string;
  programExercise: any;
  currentLog?: any;
  onSetCompleted: () => void;
};

export function ExerciseLogger({ sessionId, programExercise, currentLog, onSetCompleted }: ExerciseLoggerProps) {
  const { exercise, targetSets, targetRepsMin, targetRepsMax } = programExercise;
  
  const [prevPerformance, setPrevPerformance] = useState<any>(null);
  const [currentSets, setCurrentSets] = useState<SetPerformance[]>([]);

  useEffect(() => {
    async function loadPrev() {
      const res = await getPreviousPerformance(exercise.id);
      if (res.success && res.data) {
        setPrevPerformance(res.data);
      }
    }
    loadPrev();
  }, [exercise.id]);

  // When a set is logged, update our local array to recalculate progressive overload
  const handleSetLogged = (setNumber: number, weight: number, reps: number) => {
    setCurrentSets(prev => {
      const newSets = [...prev];
      newSets[setNumber - 1] = { weight, reps };
      return newSets.filter(Boolean); // keep valid sets
    });
    onSetCompleted();
  };

  let progressStatus: string | null = null;
  if (currentSets.length > 0 && prevPerformance?.sets?.length > 0) {
    const prevPerformances = prevPerformance.sets.map((s: any) => ({ weight: s.weightKg || 0, reps: s.reps || 0 }));
    progressStatus = evaluateProgress(prevPerformances, currentSets, targetRepsMax);
  } else if (currentSets.length > 0) {
    progressStatus = "NEW";
  }

  return (
    <Card padding="md" variant="elevated">
      <div className={styles.exerciseHeader}>
        <h3 className={styles.exerciseName}>{exercise.name}</h3>
        <div className={styles.exerciseMeta}>
          <span>{exercise.primaryMuscle} • {targetSets} sets of {targetRepsMin}-{targetRepsMax} reps</span>
          {progressStatus && (
            <span className={`${styles.progressBadge} ${
              progressStatus === "IMPROVED" || progressStatus === "READY TO INCREASE" ? styles.progressImproved :
              progressStatus === "REGRESSED" ? styles.progressRegressed : styles.progressNeutral
            }`}>
              {progressStatus}
            </span>
          )}
        </div>
      </div>

      {prevPerformance && (
        <div className={styles.prevPerformance}>
          <div className={styles.prevDate}>
            Previous: {new Date(prevPerformance.session.completedAt).toLocaleDateString()}
          </div>
          <div className={styles.prevSets}>
            {prevPerformance.sets.map((s: any) => (
              <div key={s.id} className={styles.prevSetItem}>
                <span style={{ color: "var(--color-text-muted)" }}>{s.setNumber}:</span> {s.weightKg}kg × {s.reps}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.setGridHeader}>
        <div>SET</div>
        <div>KG</div>
        <div>REPS</div>
        <div>RIR</div>
        <div></div>
      </div>

      <div className={styles.setList}>
        {Array.from({ length: targetSets }).map((_, idx) => {
          const setNumber = idx + 1;
          const prevSet = prevPerformance?.sets?.find((s: any) => s.setNumber === setNumber);
          const currentSet = currentLog?.sets?.find((s: any) => s.setNumber === setNumber);
          
          return (
            <SetRow
              key={setNumber}
              sessionId={sessionId}
              exerciseId={exercise.id}
              programExerciseId={programExercise.id}
              setNumber={setNumber}
              isWarmup={false}
              targetRepsMin={targetRepsMin}
              targetRepsMax={targetRepsMax}
              prevWeight={prevSet?.weightKg}
              prevReps={prevSet?.reps}
              currentWeight={currentSet?.weightKg}
              currentReps={currentSet?.reps}
              currentRir={currentSet?.rir}
              isAlreadyCompleted={!!currentSet}
              onCompleted={(w, r) => {
                handleSetLogged(setNumber, w, r);
              }}
            />
          );
        })}
      </div>
    </Card>
  );
}
