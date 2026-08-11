"use client";

import React, { useState } from "react";
import { logBodyweight } from "@/actions/bodyweight.actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { NavIcon } from "@/components/ui/NavIcon";

interface QuickBodyweightLogProps {
  weightUnit: string;
  latestWeight?: number | null;
}

export function QuickBodyweightLog({ weightUnit, latestWeight }: QuickBodyweightLogProps) {
  const [weight, setWeight] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const displayMultiplier = weightUnit === "lbs" ? 2.20462 : 1;
  const displayLatest = latestWeight ? (latestWeight * displayMultiplier).toFixed(1) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    
    setIsSubmitting(true);
    setSuccess(false);
    
    // Convert to kg for storage if user is using lbs
    const weightVal = parseFloat(weight);
    const weightInKg = weightUnit === "lbs" ? weightVal / 2.20462 : weightVal;
    const dateStr = new Date().toISOString().split("T")[0];
    
    const res = await logBodyweight(dateStr, weightInKg, "Quick log");
    
    if (res.success) {
      setSuccess(true);
      setWeight("");
      setTimeout(() => setSuccess(false), 3000);
    } else {
      alert("Failed to log bodyweight: " + res.error);
    }
    
    setIsSubmitting(false);
  };

  return (
    <div>
      {displayLatest && !success && (
        <p style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-sm)", marginBottom: "var(--space-4)" }}>
          Latest: <strong style={{ color: "var(--color-text-primary)", fontWeight: "var(--font-weight-semibold)" }}>{displayLatest} {weightUnit}</strong>
        </p>
      )}
      
      {success ? (
        <div style={{ 
          padding: "var(--space-3)", 
          backgroundColor: "rgba(34, 197, 94, 0.1)", 
          color: "var(--color-success)", 
          borderRadius: "var(--radius-md)", 
          fontSize: "var(--font-size-sm)", 
          textAlign: "center",
          fontWeight: "var(--font-weight-medium)"
        }}>
          Logged successfully!
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", alignItems: "stretch" }}>
          <Input 
            type="number" 
            step="0.1"
            min="0"
            value={weight} 
            onChange={(e) => setWeight(e.target.value)}
            required
            placeholder={`Weight (${weightUnit})`}
            style={{ flex: "1 1 60%", minWidth: "150px", height: "48px", fontSize: "16px" }}
          />
          <Button type="submit" disabled={isSubmitting} variant="secondary" style={{ flex: "1 1 30%", minWidth: "100px", height: "48px" }}>
            {isSubmitting ? "..." : (
              <>
                <NavIcon name="plus" size={16} style={{ marginRight: "4px" }} />
                Log
              </>
            )}
          </Button>
        </form>
      )}
    </div>
  );
}
