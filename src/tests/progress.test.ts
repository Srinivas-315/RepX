import { describe, it, expect } from "vitest";
import { evaluateProgress, calculateWorkoutVolume, getMaxWeight, getMaxReps, SetPerformance } from "../lib/workout-utils";

describe("Progress and Volume Utils", () => {
  it("calculates total workout volume correctly", () => {
    const sets: SetPerformance[] = [
      { weight: 100, reps: 5 },
      { weight: 100, reps: 5 },
      { weight: 100, reps: 4 },
    ];
    
    expect(calculateWorkoutVolume(sets)).toBe(1400); // 500 + 500 + 400
  });

  it("finds the max weight used", () => {
    const sets: SetPerformance[] = [
      { weight: 80, reps: 10 },
      { weight: 100, reps: 5 },
      { weight: 90, reps: 8 },
    ];
    
    expect(getMaxWeight(sets)).toBe(100);
  });

  it("finds the max reps used", () => {
    const sets: SetPerformance[] = [
      { weight: 80, reps: 10 },
      { weight: 100, reps: 5 },
      { weight: 90, reps: 12 },
    ];
    
    expect(getMaxReps(sets)).toBe(12);
  });

  it("evaluates progress as IMPROVED when volume increases", () => {
    const prevSets: SetPerformance[] = [
      { weight: 100, reps: 5 },
      { weight: 100, reps: 5 },
    ]; // Vol: 1000

    const currentSets: SetPerformance[] = [
      { weight: 100, reps: 6 },
      { weight: 100, reps: 5 },
    ]; // Vol: 1100

    expect(evaluateProgress(prevSets, currentSets, 12)).toBe("IMPROVED");
  });

  it("evaluates progress as REGRESSED when volume decreases", () => {
    const prevSets: SetPerformance[] = [
      { weight: 100, reps: 5 },
      { weight: 100, reps: 5 },
    ]; // Vol: 1000

    const currentSets: SetPerformance[] = [
      { weight: 100, reps: 4 },
      { weight: 100, reps: 4 },
    ]; // Vol: 800

    expect(evaluateProgress(prevSets, currentSets, 12)).toBe("REGRESSED");
  });

  it("evaluates progress as MATCHED when volume is same", () => {
    const prevSets: SetPerformance[] = [
      { weight: 100, reps: 5 },
      { weight: 100, reps: 5 },
    ]; // Vol: 1000

    const currentSets: SetPerformance[] = [
      { weight: 100, reps: 5 },
      { weight: 100, reps: 5 },
    ]; // Vol: 1000

    expect(evaluateProgress(prevSets, currentSets, 12)).toBe("MATCHED");
  });

  it("evaluates progress as NEW when no previous sets exist", () => {
    const currentSets: SetPerformance[] = [
      { weight: 100, reps: 5 },
      { weight: 100, reps: 5 },
    ];

    expect(evaluateProgress([], currentSets, 12)).toBe("NEW");
  });

  it("evaluates progress as READY TO INCREASE when max target reps hit across all sets", () => {
    // Let's say target max is 12
    const currentSets: SetPerformance[] = [
      { weight: 60, reps: 12 },
      { weight: 60, reps: 12 },
      { weight: 60, reps: 12 },
    ];

    expect(evaluateProgress([], currentSets, 12)).toBe("READY TO INCREASE");
  });
});
