import React from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import styles from "./workout.module.css";

type RestTimerProps = {
  remaining: number;
  total: number;
  onSkip: () => void;
  onAdd30: () => void;
  onSub30: () => void;
};

export function RestTimer({ remaining, total, onSkip, onAdd30, onSub30 }: RestTimerProps) {
  const progress = Math.max(0, Math.min(100, ((total - remaining) / total) * 100));

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className={styles.restTimerContainer}>
      <Card padding="md" className={styles.restTimerCard}>
        <div className={styles.restHeader}>
          <div className={styles.restTimeDisplay}>
            <span className={styles.restTime}>
              {formatTime(remaining)}
            </span>
            <span className={styles.restLabel}>Rest</span>
          </div>
          
          <Button variant="ghost" size="sm" onClick={onSkip} style={{ color: "var(--color-text-muted)" }}>
            Skip
          </Button>
        </div>

        {/* Progress Bar */}
        <div className={styles.restProgressBar}>
          <div 
            className={styles.restProgressFill}
            style={{ width: `${progress}%` }} 
          />
        </div>

        <div className={styles.restControls}>
          <Button variant="secondary" fullWidth onClick={onSub30} style={{ height: "48px", fontSize: "1.1rem" }}>- 30s</Button>
          <Button variant="secondary" fullWidth onClick={onAdd30} style={{ height: "48px", fontSize: "1.1rem" }}>+ 30s</Button>
        </div>
      </Card>
    </div>
  );
}
