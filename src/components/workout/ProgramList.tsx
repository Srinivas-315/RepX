"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createProgram, renameProgram, deleteProgram, activateProgram } from "@/actions/program.actions";
import { useRouter } from "next/navigation";
import { WorkoutProgram } from "@prisma/client";

export function ProgramList({ initialPrograms }: { initialPrograms: WorkoutProgram[] }) {
  const router = useRouter();
  const [programs, setPrograms] = useState(initialPrograms);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    
    setIsCreating(true);
    const res = await createProgram(newName);
    if (res.success) {
      setNewName("");
      // Refresh to get the new program with its ID
      router.refresh();
      // Optimistically push if possible, but router.refresh will re-fetch data
    } else {
      alert(res.error);
    }
    setIsCreating(false);
  };

  const handleActivate = async (id: string) => {
    setLoadingId(id);
    const res = await activateProgram(id);
    if (res.success) {
      setPrograms(programs.map(p => ({ ...p, isActive: p.id === id })));
      router.refresh();
    } else {
      alert(res.error);
    }
    setLoadingId(null);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) return;
    
    setLoadingId(id);
    const res = await deleteProgram(id);
    if (res.success) {
      setPrograms(programs.filter(p => p.id !== id));
    } else {
      alert(res.error);
    }
    setLoadingId(null);
  };

  const handleRename = async (id: string, currentName: string) => {
    const newName = prompt("Rename program:", currentName);
    if (!newName || newName.trim() === currentName) return;

    setLoadingId(id);
    const res = await renameProgram(id, newName.trim());
    if (res.success) {
      setPrograms(programs.map(p => p.id === id ? { ...p, name: newName.trim() } : p));
    } else {
      alert(res.error);
    }
    setLoadingId(null);
  };

  return (
    <div>
      <Card padding="md" style={{ marginBottom: "var(--space-6)" }}>
        <h2 style={{ fontSize: "var(--font-size-lg)", marginBottom: "var(--space-4)" }}>Create New Program</h2>
        <form onSubmit={handleCreate} style={{ display: "flex", gap: "var(--space-2)" }}>
          <input 
            required 
            type="text" 
            placeholder="e.g., Push Pull Legs" 
            value={newName}
            onChange={e => setNewName(e.target.value)}
            style={{ flex: 1, padding: "var(--space-2)", borderRadius: "var(--radius-sm)", border: "1px solid var(--color-border)", backgroundColor: "var(--color-bg-base)", color: "var(--color-text-primary)" }}
          />
          <Button type="submit" disabled={isCreating}>{isCreating ? "Creating..." : "Create"}</Button>
        </form>
      </Card>

      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
        {programs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "var(--space-6)" }}>
            <p style={{ color: "var(--color-text-muted)" }}>You don&apos;t have any programs yet.</p> Create one above!
          </div>
        ) : (
          programs.map(program => (
            <Card key={program.id} padding="md" style={{ borderLeft: program.isActive ? "4px solid var(--color-accent-primary)" : undefined }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "var(--space-4)" }}>
                <div>
                  <h3 style={{ fontSize: "var(--font-size-lg)", display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    {program.name}
                    {program.isActive && (
                      <span style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "10px", backgroundColor: "var(--color-accent-primary)", color: "white", fontWeight: "bold" }}>
                        ACTIVE
                      </span>
                    )}
                  </h3>
                  <div style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", marginTop: "4px" }}>
                    Created {new Date(program.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
                <Button 
                  variant="secondary" 
                  onClick={() => router.push(`/programs/${program.id}`)}
                >
                  Edit Schedule
                </Button>
                
                {!program.isActive && (
                  <Button 
                    variant="primary" 
                    onClick={() => handleActivate(program.id)}
                    disabled={loadingId === program.id}
                  >
                    Set as Active
                  </Button>
                )}

                <Button 
                  variant="secondary" 
                  onClick={() => handleRename(program.id, program.name)}
                  disabled={loadingId === program.id}
                >
                  Rename
                </Button>

                {!program.isActive && (
                  <Button 
                    variant="secondary" 
                    onClick={() => handleDelete(program.id, program.name)}
                    disabled={loadingId === program.id}
                    style={{ color: "var(--color-accent-danger)" }}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
