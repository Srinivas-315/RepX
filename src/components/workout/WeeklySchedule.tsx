"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { updateProgramDay } from "@/actions/schedule.actions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { NavIcon } from "@/components/ui/NavIcon";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type DayType = {
  id: string;
  programId: string;
  dayOfWeek: number;
  name: string;
  emphasis: string | null;
  isRestDay: boolean;
  exercises: Array<{
    id: string;
    targetSets: number;
    targetRepsMin: number;
    targetRepsMax: number;
    exercise: {
      id: string;
      name: string;
    };
  }>;
};

export function WeeklySchedule({ days, mode = "edit", currentDayOfWeek, hasInProgress, inProgressSessionId }: { days: DayType[]; mode?: "edit" | "view"; currentDayOfWeek?: number; hasInProgress?: boolean; inProgressSessionId?: string }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", emphasis: "", isRestDay: false });
  const [loading, setLoading] = useState(false);

  const startEdit = (day: DayType) => {
    setEditingId(day.id);
    setEditForm({
      name: day.name,
      emphasis: day.emphasis || "",
      isRestDay: day.isRestDay,
    });
  };

  const handleSave = async (id: string) => {
    setLoading(true);
    const res = await updateProgramDay(id, {
      name: editForm.name,
      emphasis: editForm.emphasis || null,
      isRestDay: editForm.isRestDay,
    });
    if (res.success) {
      setEditingId(null);
      router.refresh();
    } else {
      alert(res.error);
    }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      {days.map((day) => {
        const dayLabel = DAYS_OF_WEEK[day.dayOfWeek];
        const isToday = mode === "view" && currentDayOfWeek === day.dayOfWeek;
        const isEditing = editingId === day.id;

        return (
          <Card key={day.id} padding="md" variant={isToday ? "elevated" : "default"} style={isToday ? { borderColor: "var(--color-accent-primary)" } : undefined}>
            {isEditing ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                <div>
                  <h3 style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-2)" }}>{dayLabel}</h3>
                  
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-2)" }}>
                    <input 
                      type="checkbox"
                      checked={editForm.isRestDay}
                      onChange={e => setEditForm({...editForm, isRestDay: e.target.checked})}
                      id={`rest-${day.id}`}
                    />
                    <label htmlFor={`rest-${day.id}`} style={{ color: "var(--color-text-primary)" }}>Is Rest Day</label>
                  </div>

                  {!editForm.isRestDay && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                      <input 
                        type="text"
                        placeholder="Day Name (e.g., Push Day)"
                        value={editForm.name}
                        onChange={e => setEditForm({...editForm, name: e.target.value})}
                        style={{ padding: "var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-input)", color: "var(--color-text-primary)" }}
                      />
                      <input 
                        type="text"
                        placeholder="Emphasis (e.g., Chest & Triceps)"
                        value={editForm.emphasis}
                        onChange={e => setEditForm({...editForm, emphasis: e.target.value})}
                        style={{ padding: "var(--space-3)", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-input)", color: "var(--color-text-primary)" }}
                      />
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: "var(--space-2)" }}>
                  <Button variant="secondary" style={{ flex: 1 }} onClick={() => setEditingId(null)}>Cancel</Button>
                  <Button variant="primary" style={{ flex: 1 }} onClick={() => handleSave(day.id)} isLoading={loading}>Save</Button>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-4)" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "var(--font-size-sm)", color: isToday ? "var(--color-accent-primary)" : "var(--color-text-secondary)", marginBottom: "var(--space-1)", fontWeight: "var(--font-weight-bold)", display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    {dayLabel}
                    {isToday && (
                      <Badge variant="purple">Today</Badge>
                    )}
                  </div>
                  <h3 style={{ fontSize: "var(--font-size-lg)", color: day.isRestDay ? "var(--color-text-secondary)" : "var(--color-text-primary)", wordBreak: "break-word" }}>
                    {day.isRestDay ? "Rest Day" : day.name}
                  </h3>
                  {!day.isRestDay && day.emphasis && (
                    <div style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginTop: "2px" }}>
                      {day.emphasis}
                    </div>
                  )}
                  
                  {/* List exercises if in view mode and not a rest day */}
                  {mode === "view" && !day.isRestDay && day.exercises && (
                    <div style={{ marginTop: "var(--space-3)", display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
                      {day.exercises.map((pe: DayType["exercises"][0], idx: number) => (
                        <div key={pe.id} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
                          <div style={{ width: "20px", height: "20px", borderRadius: "50%", backgroundColor: "var(--color-bg-elevated)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "var(--color-text-muted)" }}>
                            {idx + 1}
                          </div>
                          <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{pe.exercise.name}</span>
                          <span style={{ color: "var(--color-text-muted)", fontSize: "var(--font-size-xs)" }}>{pe.targetSets} sets</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Summary of exercises in edit mode */}
                  {mode === "edit" && !day.isRestDay && (
                    <div style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-muted)", marginTop: "var(--space-1)" }}>
                      {day.exercises.length} {day.exercises.length === 1 ? "exercise" : "exercises"}
                    </div>
                  )}
                </div>
                
                {/* Buttons based on mode */}
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", flexShrink: 0 }}>
                  {mode === "edit" ? (
                    <>
                      <Button variant="secondary" size="sm" onClick={() => startEdit(day)}>Edit Label</Button>
                      {!day.isRestDay && (
                        <Link href={`/programs/${day.programId}/day/${day.id}`} passHref style={{ display: "block" }}>
                          <Button variant="primary" size="sm" style={{ width: "100%" }}>Exercises</Button>
                        </Link>
                      )}
                    </>
                  ) : (
                    <>
                      {isToday && !day.isRestDay && (
                        <Link href={hasInProgress && inProgressSessionId ? `/workout/${inProgressSessionId}` : "/dashboard"} passHref style={{ display: "block" }}>
                          <Button variant="primary" style={{ width: "100%" }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "var(--space-1)" }}>
                              <NavIcon name="play" size={16} /> {hasInProgress ? "Resume" : "Start"}
                            </div>
                          </Button>
                        </Link>
                      )}
                      {!day.isRestDay && (
                        <Link href={`/programs/${day.programId}/day/${day.id}`} passHref style={{ display: "block" }}>
                          <Button variant="secondary" size="sm" style={{ width: "100%" }}>Edit</Button>
                        </Link>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
