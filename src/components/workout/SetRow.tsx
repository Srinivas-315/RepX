import React, { useState } from "react";
import { logSet } from "@/actions/workout.actions";
import { RIR_LABELS } from "@/lib/utils";
import styles from "./workout.module.css";
import { NavIcon } from "@/components/ui/NavIcon";

type SetRowProps = {
  sessionId: string;
  exerciseId: string;
  programExerciseId?: string;
  setNumber: number;
  isWarmup: boolean;
  targetRepsMin: number;
  targetRepsMax: number;
  prevWeight?: number;
  prevReps?: number;
  currentWeight?: number;
  currentReps?: number;
  currentRir?: number;
  isAlreadyCompleted?: boolean;
  onCompleted: (weight: number, reps: number) => void;
};

export function SetRow({
  sessionId,
  exerciseId,
  programExerciseId,
  setNumber,
  isWarmup,
  targetRepsMin,
  targetRepsMax,
  prevWeight,
  prevReps,
  currentWeight,
  currentReps,
  currentRir,
  isAlreadyCompleted = false,
  onCompleted,
}: SetRowProps) {
  // Initialize from current if exists, otherwise fallback to prev
  const [weight, setWeight] = useState<string>(currentWeight ? String(currentWeight) : (prevWeight ? String(prevWeight) : ""));
  const [reps, setReps] = useState<string>(currentReps ? String(currentReps) : (prevReps ? String(prevReps) : String(targetRepsMax)));
  const [rir, setRir] = useState<number | "">(currentRir ?? "");
  const [isCompleted, setIsCompleted] = useState(isAlreadyCompleted);
  const [isLoading, setIsLoading] = useState(false);

  const handleComplete = async () => {
    if (!weight || !reps) return;
    
    setIsLoading(true);
    const result = await logSet({
      sessionId,
      exerciseId,
      programExerciseId,
      setNumber,
      weightKg: parseFloat(weight),
      reps: parseInt(reps, 10),
      rir: rir !== "" ? Number(rir) : undefined,
      isWarmup,
    });

    setIsLoading(false);
    
    if (result.success) {
      setIsCompleted(true);
      onCompleted(parseFloat(weight), parseInt(reps, 10));
    } else {
      alert("Failed to log set. Try again.");
    }
  };

  return (
    <div className={`${styles.setRow} ${isCompleted ? styles.setRowCompleted : ""}`}>
      <div className={styles.setNumber}>
        {isWarmup ? "W" : setNumber}
      </div>

      <input
        type="number"
        inputMode="decimal"
        placeholder="kg"
        value={weight}
        onChange={(e) => { setWeight(e.target.value); setIsCompleted(false); }}
        disabled={isLoading}
        className={`${styles.setInput} ${isCompleted ? styles.setInputCompleted : ""}`}
      />

      <input
        type="number"
        inputMode="numeric"
        placeholder="reps"
        value={reps}
        onChange={(e) => { setReps(e.target.value); setIsCompleted(false); }}
        disabled={isLoading}
        className={`${styles.setInput} ${isCompleted ? styles.setInputCompleted : ""}`}
      />

      <select
        value={rir}
        onChange={(e) => { setRir(e.target.value ? Number(e.target.value) : ""); setIsCompleted(false); }}
        disabled={isLoading}
        className={`${styles.setInput} ${styles.selectInput} ${isCompleted ? styles.setInputCompleted : ""}`}
      >
        <option value="">RIR</option>
        {[0, 1, 2, 3, 4].map(val => (
          <option key={val} value={val}>{val}</option>
        ))}
      </select>

      <button
        onClick={handleComplete}
        disabled={isLoading || !weight || !reps}
        className={`${styles.checkButton} ${isCompleted ? styles.checkButtonCompleted : ""} ${isLoading || !weight || !reps ? styles.checkButtonDisabled : ""}`}
      >
        {isLoading ? "..." : (isCompleted ? <NavIcon name="check" size={18} /> : <NavIcon name="check" size={18} />)}
      </button>
    </div>
  );
}
