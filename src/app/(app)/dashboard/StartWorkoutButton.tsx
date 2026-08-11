"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { NavIcon } from "@/components/ui/NavIcon";
import { startWorkoutSession } from "@/actions/workout.actions";

interface StartWorkoutButtonProps {
  programDayId: string;
  hasInProgress?: boolean;
  inProgressSessionId?: string | null;
}

export function StartWorkoutButton({ programDayId, hasInProgress, inProgressSessionId }: StartWorkoutButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isStartingFresh, setIsStartingFresh] = useState(false);

  const handleStart = async (forceNew: boolean = false) => {
    if (forceNew) {
      if (!window.confirm("This will overwrite your existing in-progress workout. Are you sure you want to start fresh?")) {
        return;
      }
      setIsStartingFresh(true);
    }
    
    setIsLoading(true);

    const result = await startWorkoutSession(programDayId, forceNew);
    if (result.success && result.sessionId) {
      router.push(`/workout/${result.sessionId}`);
    } else {
      console.error(result.error);
      setIsLoading(false);
      setIsStartingFresh(false);
      alert(result.error || "Failed to start workout. Please try again.");
    }
  };

  const handleResume = () => {
    if (inProgressSessionId) {
      router.push(`/workout/${inProgressSessionId}`);
    }
  };

  if (hasInProgress && inProgressSessionId) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
        <Button fullWidth onClick={handleResume} variant="primary">
          <NavIcon name="play" size={16} style={{ marginRight: "6px" }} />
          Resume Workout
        </Button>
        <Button fullWidth onClick={() => handleStart(true)} isLoading={isStartingFresh} variant="secondary">
          <NavIcon name="rotate-cw" size={16} style={{ marginRight: "6px" }} />
          Start Fresh
        </Button>
      </div>
    );
  }

  return (
    <Button fullWidth onClick={() => handleStart(false)} isLoading={isLoading} variant="primary">
      <NavIcon name="play" size={16} style={{ marginRight: "6px" }} />
      Start Workout
    </Button>
  );
}
