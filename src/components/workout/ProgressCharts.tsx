"use client";

import React, { useState, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

type ProgressChartsProps = {
  workoutHistory: Array<{ date: string; volume: number; dateStr: string }>;
  exerciseProgress: Record<string, { date: string; maxWeight: number; volume: number; name: string }[]>;
  muscleChartData: Array<{ muscle: string; volume: number; sets: number }>;
};

export function ProgressCharts({ workoutHistory, exerciseProgress, muscleChartData }: ProgressChartsProps) {
  const exercises = Object.keys(exerciseProgress);
  const [selectedExerciseId, setSelectedExerciseId] = useState(exercises.length > 0 ? exercises[0] : "");

  const currentExerciseData = useMemo(() => {
    return selectedExerciseId ? exerciseProgress[selectedExerciseId] : [];
  }, [selectedExerciseId, exerciseProgress]);

  const currentExerciseName = currentExerciseData.length > 0 ? currentExerciseData[0].name : "";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      
      {/* Exercise Progression */}
      {exercises.length > 0 && (
        <Card padding="md">
          <h2 style={{ fontSize: "var(--font-size-lg)", color: "var(--color-text-primary)", marginBottom: "var(--space-4)" }}>
            Exercise Progression
          </h2>
          
          <select 
            value={selectedExerciseId} 
            onChange={(e) => setSelectedExerciseId(e.target.value)}
            style={{
              width: "100%",
              padding: "var(--space-2)",
              backgroundColor: "var(--color-bg-base)",
              color: "var(--color-text-primary)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-sm)",
              marginBottom: "var(--space-4)",
              fontSize: "var(--font-size-md)"
            }}
          >
            {exercises.map(id => (
              <option key={id} value={id}>{exerciseProgress[id][0].name}</option>
            ))}
          </select>

          {currentExerciseData.length > 1 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
              <div>
                <h3 style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-2)", textAlign: "center" }}>
                  Max Weight (kg)
                </h3>
                <div style={{ width: "100%", height: 250 }}>
                  <ResponsiveContainer>
                    <LineChart data={currentExerciseData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={12} tickFormatter={(val) => val.substring(5)} />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} width={30} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "var(--color-bg-elevated)", border: "1px solid var(--color-border)", borderRadius: "8px" }}
                        itemStyle={{ color: "var(--color-accent-primary)" }}
                      />
                      <Line type="monotone" dataKey="maxWeight" stroke="var(--color-accent-primary)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Weight" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-2)", textAlign: "center" }}>
                  Volume (kg)
                </h3>
                <div style={{ width: "100%", height: 250 }}>
                  <ResponsiveContainer>
                    <BarChart data={currentExerciseData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={12} tickFormatter={(val) => val.substring(5)} />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} width={40} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "var(--color-bg-elevated)", border: "1px solid var(--color-border)", borderRadius: "8px" }}
                        itemStyle={{ color: "var(--color-accent-success)" }}
                      />
                      <Bar dataKey="volume" fill="var(--color-accent-success)" radius={[4, 4, 0, 0]} name="Volume" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "var(--space-4)", color: "var(--color-text-muted)" }}>
              Need at least 2 sessions to show progression for {currentExerciseName}.
            </div>
          )}
        </Card>
      )}

      {/* Weekly Training Volume */}
      <Card padding="md">
        <h2 style={{ fontSize: "var(--font-size-lg)", color: "var(--color-text-primary)", marginBottom: "var(--space-4)" }}>
          Workout Volume (kg)
        </h2>
        <div style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer>
            <BarChart data={workoutHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={12} tickFormatter={(val) => val.substring(5)} />
              <YAxis stroke="var(--color-text-muted)" fontSize={12} width={40} />
              <Tooltip 
                contentStyle={{ backgroundColor: "var(--color-bg-elevated)", border: "1px solid var(--color-border)", borderRadius: "8px" }}
                itemStyle={{ color: "var(--color-accent-warning)" }}
              />
              <Bar dataKey="volume" fill="var(--color-accent-warning)" radius={[4, 4, 0, 0]} name="Session Volume" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Muscle Group Breakdown */}
      <Card padding="md">
        <h2 style={{ fontSize: "var(--font-size-lg)", color: "var(--color-text-primary)", marginBottom: "var(--space-4)" }}>
          Muscle Group Volume
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          {muscleChartData.map((data, idx) => (
            <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--color-border)", paddingBottom: "var(--space-2)" }}>
              <div style={{ fontWeight: "var(--font-weight-medium)", color: "var(--color-text-primary)" }}>
                {data.muscle}
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: "var(--font-weight-bold)", color: "var(--color-accent-primary)" }}>
                  {data.volume.toLocaleString()} kg
                </div>
                <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
                  {data.sets} sets
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

    </div>
  );
}
