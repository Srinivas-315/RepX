"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { updateProgramExercise, removeExerciseFromDay, reorderExercises, addExerciseToDay } from "@/actions/editor.actions";
import { ExerciseLibrary } from "./ExerciseLibrary";
import { useRouter } from "next/navigation";
import { Exercise } from "@prisma/client";

export function WorkoutEditor({ dayId, initialExercises, allExercises, currentUserId }: { dayId: string; initialExercises: Array<{id: string, exerciseId: string, targetSets: number, targetRepsMin: number, targetRepsMax: number, restSeconds: number, exercise: {name: string, id: string, primaryMuscle: string, category: string}}>; allExercises: Exercise[]; currentUserId: string }) {
  const router = useRouter();
  const [exercises, setExercises] = useState(initialExercises);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  const handleUpdate = async (id: string, field: string, value: number) => {
    setExercises(exercises.map(e => e.id === id ? { ...e, [field]: value } : e));
    await updateProgramExercise(id, { [field]: value });
    router.refresh();
  };

  const handleRemove = async (id: string) => {
    if (!confirm("Remove this exercise?")) return;
    setLoading(id);
    const res = await removeExerciseFromDay(id);
    if (res.success) {
      setExercises(exercises.filter(e => e.id !== id));
    }
    setLoading(null);
  };

  const moveUp = async (index: number) => {
    if (index === 0) return;
    const newArr = [...exercises];
    const temp = newArr[index - 1];
    newArr[index - 1] = newArr[index];
    newArr[index] = temp;
    setExercises(newArr);
    await reorderExercises(dayId, newArr.map(e => e.id));
  };

  const moveDown = async (index: number) => {
    if (index === exercises.length - 1) return;
    const newArr = [...exercises];
    const temp = newArr[index + 1];
    newArr[index + 1] = newArr[index];
    newArr[index] = temp;
    setExercises(newArr);
    await reorderExercises(dayId, newArr.map(e => e.id));
  };

  const handleAddExercise = async (exerciseId: string) => {
    setIsModalOpen(false);
    setLoading("adding");
    const res = await addExerciseToDay(dayId, exerciseId);
    if (res.success) {
      router.refresh(); // We need to fetch the newly created ProgramExercise object to render it
      // A quick reload will get it from the server since we don't have the full object here
      window.location.reload();
    } else {
      alert(res.error);
    }
    setLoading(null);
  };

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", marginBottom: "var(--space-6)" }}>
        {exercises.length === 0 ? (
          <div style={{ textAlign: "center", padding: "var(--space-6)", color: "var(--color-text-muted)" }}>
            No exercises added to this day yet.
          </div>
        ) : (
          exercises.map((pe, index) => (
            <Card key={pe.id} padding="md" style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h3 style={{ fontSize: "var(--font-size-lg)", color: "var(--color-text-primary)" }}>{pe.exercise.name}</h3>
                  <div style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
                    {pe.exercise.primaryMuscle} • {pe.exercise.category}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "4px" }}>
                  <button onClick={() => moveUp(index)} disabled={index === 0} style={{ padding: "4px 8px", background: "var(--color-bg-base)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", color: index === 0 ? "var(--color-text-muted)" : "var(--color-text-primary)" }}>↑</button>
                  <button onClick={() => moveDown(index)} disabled={index === exercises.length - 1} style={{ padding: "4px 8px", background: "var(--color-bg-base)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", color: index === exercises.length - 1 ? "var(--color-text-muted)" : "var(--color-text-primary)" }}>↓</button>
                  <button onClick={() => handleRemove(pe.id)} disabled={loading === pe.id} style={{ padding: "4px 8px", background: "var(--color-bg-base)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-sm)", color: "var(--color-accent-danger)" }}>×</button>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-3)" }}>
                <div>
                  <label style={{ display: "block", fontSize: "11px", color: "var(--color-text-secondary)", marginBottom: "2px" }}>Sets</label>
                  <input 
                    type="number" 
                    value={pe.targetSets} 
                    onChange={e => handleUpdate(pe.id, "targetSets", parseInt(e.target.value) || 0)}
                    style={{ width: "100%", padding: "var(--space-2)", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-base)", color: "var(--color-text-primary)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", color: "var(--color-text-secondary)", marginBottom: "2px" }}>Rest (sec)</label>
                  <input 
                    type="number" 
                    value={pe.restSeconds} 
                    onChange={e => handleUpdate(pe.id, "restSeconds", parseInt(e.target.value) || 0)}
                    style={{ width: "100%", padding: "var(--space-2)", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-base)", color: "var(--color-text-primary)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", color: "var(--color-text-secondary)", marginBottom: "2px" }}>Min Reps</label>
                  <input 
                    type="number" 
                    value={pe.targetRepsMin} 
                    onChange={e => handleUpdate(pe.id, "targetRepsMin", parseInt(e.target.value) || 0)}
                    style={{ width: "100%", padding: "var(--space-2)", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-base)", color: "var(--color-text-primary)" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", color: "var(--color-text-secondary)", marginBottom: "2px" }}>Max Reps</label>
                  <input 
                    type="number" 
                    value={pe.targetRepsMax} 
                    onChange={e => handleUpdate(pe.id, "targetRepsMax", parseInt(e.target.value) || 0)}
                    style={{ width: "100%", padding: "var(--space-2)", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-base)", color: "var(--color-text-primary)" }}
                  />
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Button variant="primary" style={{ width: "100%" }} onClick={() => setIsModalOpen(true)}>
        + Add Exercise
      </Button>

      {/* Full screen modal for selecting an exercise */}
      {isModalOpen && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content animate-fade-in-up">
            <div style={{ 
              padding: "20px 24px", 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center", 
              borderBottom: "1px solid var(--color-border)",
              backgroundColor: "rgba(255,255,255,0.02)"
            }}>
              <h2 style={{ fontSize: "var(--font-size-lg)", fontWeight: "600", margin: 0 }}>Add Exercise</h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                style={{ 
                  background: "rgba(255,255,255,0.05)", 
                  border: "none", 
                  color: "var(--color-text-secondary)", 
                  cursor: "pointer", 
                  display: "flex", 
                  padding: "8px", 
                  borderRadius: "50%",
                  transition: "background 0.2s"
                }}
                onMouseOver={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
                onMouseOut={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            
            <div style={{ padding: "24px", overflowY: "auto", flex: 1, WebkitOverflowScrolling: "touch" }}>
              <ExerciseLibrary 
                initialExercises={allExercises} 
                currentUserId={currentUserId} 
                isSelectionMode={true} 
                onSelect={handleAddExercise} 
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
