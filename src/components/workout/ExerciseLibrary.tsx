"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { deleteCustomExercise, createCustomExercise } from "@/actions/exercise.actions";

type ExerciseLibraryProps = {
  initialExercises: any[];
  currentUserId: string;
  onSelect?: (exerciseId: string) => void;
  isSelectionMode?: boolean;
};

export function ExerciseLibrary({ initialExercises, currentUserId, onSelect, isSelectionMode = false }: ExerciseLibraryProps) {
  const [exercises, setExercises] = useState(initialExercises || []);
  const [search, setSearch] = useState("");
  const [muscleFilter, setMuscleFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    primaryMuscle: "Chest",
    category: "compound",
    isCompound: true,
    equipment: "barbell"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const muscles = ["All", ...Array.from(new Set(exercises.map(e => e.primaryMuscle)))].sort();

  const filteredExercises = exercises.filter(ex => {
    if (search && !ex.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (muscleFilter !== "All" && ex.primaryMuscle !== muscleFilter) return false;
    if (categoryFilter !== "All" && ex.category !== categoryFilter) return false;
    return true;
  });

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This might break existing programs that use it.`)) return;
    
    const res = await deleteCustomExercise(id);
    if (res.success) {
      setExercises(prev => prev.filter(e => e.id !== id));
    } else {
      alert(res.error);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const res = await createCustomExercise(formData);
    
    if (res.success && res.exercise) {
      setExercises([...exercises, res.exercise].sort((a, b) => a.name.localeCompare(b.name)));
      setShowCreateForm(false);
      setFormData({ name: "", primaryMuscle: "Chest", category: "compound", isCompound: true, equipment: "barbell" });
    } else {
      setError(res.error || "Failed to create exercise.");
    }
    setLoading(false);
  };

  return (
    <div>
      {/* Filters & Search */}
      {!showCreateForm && (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)", marginBottom: "var(--space-4)" }}>
          
          {/* Search Bar */}
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-secondary)", display: "flex", alignItems: "center" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <input 
              type="text" 
              placeholder="Search exercises..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ 
                padding: "14px 14px 14px 40px", 
                width: "100%", 
                borderRadius: "var(--radius-lg)", 
                border: "1px solid var(--color-border)", 
                backgroundColor: "rgba(255, 255, 255, 0.03)", 
                color: "var(--color-text-primary)",
                fontSize: "var(--font-size-md)",
                outline: "none",
                transition: "border-color 0.2s"
              }}
              onFocus={(e) => e.target.style.borderColor = "var(--color-accent-primary)"}
              onBlur={(e) => e.target.style.borderColor = "var(--color-border)"}
            />
          </div>

          {/* Muscle Group Chips */}
          <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px", WebkitOverflowScrolling: "touch", msOverflowStyle: "none", scrollbarWidth: "none" }}>
            {["All", "Chest", "Back", "Shoulders", "Biceps", "Triceps", "Quads", "Hamstrings", "Glutes", "Calves", "Abs"].map(m => (
              <button
                key={m}
                onClick={() => setMuscleFilter(m)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "20px",
                  border: muscleFilter === m ? "1px solid var(--color-accent-primary)" : "1px solid var(--color-border)",
                  backgroundColor: muscleFilter === m ? "var(--color-accent-primary)" : "transparent",
                  color: muscleFilter === m ? "var(--color-bg-base)" : "var(--color-text-primary)",
                  fontSize: "var(--font-size-sm)",
                  fontWeight: muscleFilter === m ? "600" : "400",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "all 0.2s"
                }}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Category Chips */}
          <div style={{ display: "flex", gap: "8px" }}>
            {[
              { label: "All Categories", val: "All" },
              { label: "Compound", val: "compound" },
              { label: "Isolation", val: "isolation" }
            ].map(cat => (
              <button
                key={cat.val}
                onClick={() => setCategoryFilter(cat.val)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "20px",
                  border: categoryFilter === cat.val ? "1px solid var(--color-text-primary)" : "1px solid var(--color-border)",
                  backgroundColor: categoryFilter === cat.val ? "var(--color-text-primary)" : "rgba(255,255,255,0.02)",
                  color: categoryFilter === cat.val ? "var(--color-bg-base)" : "var(--color-text-secondary)",
                  fontSize: "var(--font-size-xs)",
                  cursor: "pointer",
                  transition: "all 0.2s"
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

        </div>
      )}

      {/* Create Form */}
      {showCreateForm && (
        <Card padding="md" style={{ marginBottom: "var(--space-4)" }}>
          <h2 style={{ fontSize: "var(--font-size-lg)", marginBottom: "var(--space-4)", color: "var(--color-text-primary)" }}>New Custom Exercise</h2>
          {error && <div style={{ color: "var(--color-accent-danger)", marginBottom: "var(--space-3)", fontSize: "var(--font-size-sm)" }}>{error}</div>}
          
          <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            <div>
              <label style={{ display: "block", fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Exercise Name</label>
              <input 
                required 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                style={{ width: "100%", padding: "var(--space-2)", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-base)", color: "var(--color-text-primary)" }}
              />
            </div>
            
            <div style={{ display: "flex", gap: "var(--space-3)" }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Primary Muscle</label>
                <input 
                  required 
                  type="text" 
                  value={formData.primaryMuscle}
                  onChange={e => setFormData({...formData, primaryMuscle: e.target.value})}
                  style={{ width: "100%", padding: "var(--space-2)", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-base)", color: "var(--color-text-primary)" }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginBottom: "4px" }}>Category</label>
                <select 
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value, isCompound: e.target.value === "compound"})}
                  style={{ width: "100%", padding: "var(--space-2)", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-base)", color: "var(--color-text-primary)" }}
                >
                  <option value="compound">Compound</option>
                  <option value="isolation">Isolation</option>
                </select>
              </div>
            </div>

            <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
              <Button type="button" variant="secondary" style={{ flex: 1 }} onClick={() => setShowCreateForm(false)}>Cancel</Button>
              <Button type="submit" variant="primary" style={{ flex: 1 }} disabled={loading}>{loading ? "Saving..." : "Save Exercise"}</Button>
            </div>
          </form>
        </Card>
      )}

      {/* List */}
      {!showCreateForm && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "-4px" }}>
            <button 
              onClick={() => setShowCreateForm(true)}
              style={{ background: "none", border: "none", color: "var(--color-accent-primary)", fontSize: "var(--font-size-sm)", fontWeight: "500", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Create Custom Exercise
            </button>
          </div>

          {filteredExercises.length === 0 ? (
            <div style={{ textAlign: "center", padding: "var(--space-6)", color: "var(--color-text-muted)" }}>No exercises found.</div>
          ) : (
            filteredExercises.map(ex => (
              <div 
                key={ex.id}
                style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "center",
                  padding: "16px",
                  borderRadius: "var(--radius-lg)",
                  backgroundColor: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.05)",
                  transition: "background-color 0.2s"
                }}
              >
                <div 
                  onClick={() => onSelect?.(ex.id)}
                  style={{ flex: 1, cursor: isSelectionMode ? "pointer" : "default" }}
                >
                  <div style={{ fontWeight: "600", color: "var(--color-text-primary)", fontSize: "var(--font-size-md)", marginBottom: "4px" }}>
                    {ex.name}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--color-text-muted)", textTransform: "capitalize", display: "flex", alignItems: "center", gap: "6px" }}>
                    <span>{ex.primaryMuscle}</span>
                    <span style={{ fontSize: "8px", opacity: 0.5 }}>•</span>
                    <span>{ex.category}</span>
                    {ex.userId && (
                      <>
                        <span style={{ fontSize: "8px", opacity: 0.5 }}>•</span>
                        <span style={{ color: "var(--color-accent-primary)" }}>Custom</span>
                      </>
                    )}
                  </div>
                </div>
                
                {!isSelectionMode && ex.userId === currentUserId && (
                  <button 
                    onClick={() => handleDelete(ex.id, ex.name)}
                    style={{ background: "none", border: "none", color: "var(--color-accent-danger)", fontSize: "20px", cursor: "pointer", padding: "8px", opacity: 0.8 }}
                    aria-label="Delete custom exercise"
                  >
                    ×
                  </button>
                )}
                {isSelectionMode && (
                  <button 
                    onClick={() => onSelect?.(ex.id)}
                    style={{ 
                      backgroundColor: "var(--color-accent-primary)", 
                      color: "var(--color-bg-base)", 
                      border: "none", 
                      borderRadius: "20px", 
                      padding: "6px 14px", 
                      fontSize: "var(--font-size-sm)", 
                      fontWeight: "600", 
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px"
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Add
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
