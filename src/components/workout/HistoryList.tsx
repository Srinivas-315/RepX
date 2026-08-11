"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { NavIcon } from "@/components/ui/NavIcon";

type HistoryListProps = {
  workouts: Array<{
    id: string;
    completedAt: Date | string | null;
    durationSeconds: number | null;
    programDay?: { name: string } | null;
    exerciseLogs: Array<{
      id: string;
      exercise: { name: string };
      sets: Array<{
        id: string;
        isWarmup: boolean;
        reps: number | null;
        weightKg: number | null;
        setNumber: number;
        rir: number | null;
      }>;
    }>;
  }>;
};

export function HistoryList({ workouts }: HistoryListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  const formatDate = (date: Date | string | null) => {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(date ? new Date(date) : new Date());
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      {workouts.map((workout) => {
        const isExpanded = expandedId === workout.id;
        
        let totalVolume = 0;
        workout.exerciseLogs.forEach((log) => {
          log.sets.forEach((set) => {
            if (!set.isWarmup && set.reps && set.weightKg) {
              totalVolume += set.reps * set.weightKg;
            }
          });
        });

        return (
          <Card key={workout.id} padding="md" style={{ transition: "all 0.2s" }} variant={isExpanded ? "elevated" : "default"}>
            <div 
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
              onClick={() => toggleExpand(workout.id)}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <h2 style={{ fontSize: "var(--font-size-lg)", margin: 0, color: "var(--color-text-primary)", wordBreak: "break-word" }}>
                  {workout.programDay?.name || "Freestyle Workout"}
                </h2>
                <div style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginTop: "var(--space-1)" }}>
                  {formatDate(workout.completedAt)}
                </div>
              </div>
              <div style={{ textAlign: "right", display: "flex", alignItems: "center", gap: "var(--space-3)", flexShrink: 0 }}>
                <div style={{ fontWeight: "var(--font-weight-bold)", color: "var(--color-text-primary)" }}>
                  {totalVolume > 0 ? `${totalVolume.toLocaleString()} kg` : (workout.durationSeconds ? formatTime(workout.durationSeconds) : "")}
                </div>
                <div style={{ color: "var(--color-text-muted)", transition: "transform 0.2s", transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" }}>
                  <NavIcon name="chevron-down" size={20} />
                </div>
              </div>
            </div>

            {isExpanded && (
              <div style={{ marginTop: "var(--space-4)", paddingTop: "var(--space-4)", borderTop: "1px solid var(--color-border)" }}>
                
                {/* Summary Stats row */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-2)", marginBottom: "var(--space-4)" }}>
                  <div style={{ backgroundColor: "var(--color-bg-input)", padding: "var(--space-3)", borderRadius: "var(--radius-md)", textAlign: "center" }}>
                    <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "var(--space-1)" }}>Duration</div>
                    <div style={{ fontWeight: "var(--font-weight-bold)", fontSize: "var(--font-size-lg)", color: "var(--color-text-primary)" }}>{workout.durationSeconds ? formatTime(workout.durationSeconds) : "-"}</div>
                  </div>
                  <div style={{ backgroundColor: "var(--color-bg-input)", padding: "var(--space-3)", borderRadius: "var(--radius-md)", textAlign: "center" }}>
                    <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "var(--space-1)" }}>Volume</div>
                    <div style={{ fontWeight: "var(--font-weight-bold)", fontSize: "var(--font-size-lg)", color: "var(--color-text-primary)" }}>{totalVolume > 0 ? `${totalVolume.toLocaleString()} kg` : "N/A"}</div>
                  </div>
                </div>

                <h3 style={{ fontSize: "var(--font-size-md)", color: "var(--color-text-secondary)", marginBottom: "var(--space-3)" }}>Exercises</h3>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                  {workout.exerciseLogs.map((log, idx: number) => {
                    const workingSets = log.sets.filter((s) => !s.isWarmup && s.reps && s.weightKg);
                    
                    return (
                      <div key={log.id}>
                        <div style={{ fontWeight: "var(--font-weight-medium)", color: "var(--color-text-primary)", marginBottom: "var(--space-2)", display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                          <span style={{ color: "var(--color-text-muted)", fontSize: "var(--font-size-sm)" }}>{idx + 1}.</span> {log.exercise?.name}
                        </div>
                        
                        {workingSets.length === 0 ? (
                          <div style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-muted)", paddingLeft: "var(--space-4)" }}>No working sets logged.</div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)", paddingLeft: "var(--space-4)" }}>
                            {workingSets.map((set) => (
                              <div key={set.id} style={{ 
                                display: "flex", 
                                justifyContent: "space-between",
                                fontSize: "var(--font-size-sm)",
                                padding: "var(--space-2)",
                                backgroundColor: "var(--color-bg-elevated)",
                                borderRadius: "var(--radius-sm)"
                              }}>
                                <span style={{ color: "var(--color-text-secondary)" }}>Set {set.setNumber}</span>
                                <span><strong style={{ color: "var(--color-text-primary)" }}>{set.weightKg} kg</strong> × {set.reps} {set.rir !== null ? <span style={{ color: "var(--color-text-muted)", fontSize: "var(--font-size-xs)", marginLeft: "var(--space-2)" }}>RIR {set.rir}</span> : ""}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
