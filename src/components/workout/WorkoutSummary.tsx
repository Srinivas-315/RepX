import React from "react";
import { Card } from "@/components/ui/Card";
import { MetricCard } from "@/components/ui/MetricCard";
import { Button } from "@/components/ui/Button";

type WorkoutSummaryProps = {
  summary: {
    durationSeconds: number;
    totalSets: number;
    totalReps: number;
    totalVolume: number;
    exercisesCompleted: number;
    brokenPRs?: Array<{exerciseName: string; recordType: string; value: number; previousValue?: number}>;
    exerciseSummaries?: Array<{exerciseName: string; progressStatus: string; volume: number; sets: number}>;
  };
  onGoHome: () => void;
};

export function WorkoutSummary({ summary, onGoHome }: WorkoutSummaryProps) {
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div style={{ padding: "var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-6)", paddingBottom: "120px", maxWidth: "var(--content-max-width)", margin: "0 auto" }}>
      <header style={{ textAlign: "center", marginBottom: "var(--space-4)" }}>
        <h1 style={{ fontSize: "var(--font-size-3xl)", color: "var(--color-accent-success)", marginBottom: "var(--space-2)" }}>
          Workout Complete!
        </h1>
        <p style={{ color: "var(--color-text-secondary)" }}>Great job crushing today&apos;s session.</p>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
        <MetricCard
          label="Duration"
          value={formatTime(summary.durationSeconds)}
        />
        <MetricCard
          label="Volume"
          value={`${summary.totalVolume.toLocaleString()} kg`}
        />
        <MetricCard
          label="Total Sets"
          value={summary.totalSets.toString()}
        />
        <MetricCard
          label="Total Reps"
          value={summary.totalReps.toString()}
        />
      </div>

      {summary.brokenPRs && summary.brokenPRs.length > 0 && (
        <div style={{ marginTop: "var(--space-2)" }}>
          <h2 style={{ fontSize: "var(--font-size-lg)", color: "var(--color-text-primary)", marginBottom: "var(--space-3)" }}>Personal Records 🏆</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
            {summary.brokenPRs.map((pr: NonNullable<WorkoutSummaryProps["summary"]["brokenPRs"]>[0], idx: number) => (
              <Card key={idx} padding="md" style={{ borderLeft: "4px solid var(--color-accent-warning)", backgroundColor: "rgba(241, 196, 15, 0.05)" }}>
                <div style={{ fontWeight: "var(--font-weight-bold)", color: "var(--color-accent-warning)", marginBottom: "var(--space-1)" }}>{pr.exerciseName}</div>
                <div style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
                  New {pr.recordType.replace("_", " ")}: <strong style={{ color: "var(--color-text-primary)" }}>{pr.value}</strong>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {summary.exerciseSummaries && summary.exerciseSummaries.length > 0 && (
        <div style={{ marginTop: "var(--space-2)" }}>
          <h2 style={{ fontSize: "var(--font-size-lg)", color: "var(--color-text-primary)", marginBottom: "var(--space-3)" }}>Exercise Performance</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {summary.exerciseSummaries.map((ex: {exerciseName: string; progressStatus: string; volume: number; sets: number}, idx: number) => {
              // Determine badge color
              let badgeBg = "var(--color-bg-elevated)";
              let badgeColor = "var(--color-text-secondary)";
              if (ex.progressStatus === "IMPROVED") {
                badgeBg = "rgba(46, 204, 113, 0.15)";
                badgeColor = "var(--color-accent-success)";
              } else if (ex.progressStatus === "READY TO INCREASE") {
                badgeBg = "rgba(52, 152, 219, 0.15)";
                badgeColor = "var(--color-accent-primary)";
              } else if (ex.progressStatus === "REGRESSED") {
                badgeBg = "rgba(231, 76, 60, 0.15)";
                badgeColor = "var(--color-accent-danger)";
              } else if (ex.progressStatus === "NEW") {
                badgeBg = "rgba(155, 89, 182, 0.15)";
                badgeColor = "#c39bd3";
              }

              return (
                <Card key={idx} padding="md">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontWeight: "var(--font-weight-medium)", color: "var(--color-text-primary)" }}>{ex.exerciseName}</div>
                    <div style={{
                      fontSize: "var(--font-size-xs)",
                      fontWeight: "var(--font-weight-bold)",
                      padding: "4px 8px",
                      borderRadius: "var(--radius-sm)",
                      backgroundColor: badgeBg,
                      color: badgeColor,
                    }}>
                      {ex.progressStatus}
                    </div>
                  </div>
                  <div style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginTop: "var(--space-1)" }}>
                    {ex.sets} sets | {ex.volume.toLocaleString()} kg
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <Button variant="primary" fullWidth onClick={onGoHome} style={{ marginTop: "var(--space-4)" }}>
        Return to Dashboard
      </Button>
    </div>
  );
}
