import { describe, it, expect } from "vitest";
import {
  calculateWorkoutVolume,
  getMaxWeight,
  getMaxReps,
  evaluateProgress,
  SetPerformance,
} from "@/lib/workout-utils";

describe("Workout Utils", () => {
  describe("calculateWorkoutVolume", () => {
    it("should return 0 for an empty array of sets", () => {
      expect(calculateWorkoutVolume([])).toBe(0);
    });

    it("should calculate the correct volume for multiple sets", () => {
      const sets: SetPerformance[] = [
        { weight: 100, reps: 5 }, // 500
        { weight: 100, reps: 5 }, // 500
        { weight: 100, reps: 4 }, // 400
      ];
      expect(calculateWorkoutVolume(sets)).toBe(1400);
    });
  });

  describe("getMaxWeight", () => {
    it("should return 0 for empty sets", () => {
      expect(getMaxWeight([])).toBe(0);
    });

    it("should return the highest weight used across all sets", () => {
      const sets = [
        { weight: 80, reps: 10 },
        { weight: 100, reps: 5 },
        { weight: 90, reps: 8 },
      ];
      expect(getMaxWeight(sets)).toBe(100);
    });
  });

  describe("getMaxReps", () => {
    it("should return 0 for empty sets", () => {
      expect(getMaxReps([])).toBe(0);
    });

    it("should return the highest reps performed across all sets", () => {
      const sets = [
        { weight: 100, reps: 4 },
        { weight: 100, reps: 5 },
        { weight: 100, reps: 3 },
      ];
      expect(getMaxReps(sets)).toBe(5);
    });
  });

  describe("evaluateProgress", () => {
    it("should return NEW if there are no previous sets", () => {
      const currentSets = [{ weight: 100, reps: 5 }];
      expect(evaluateProgress([], currentSets, 10)).toBe("NEW");
    });

    it("should return NEW if there are no current sets", () => {
      const prevSets = [{ weight: 100, reps: 5 }];
      expect(evaluateProgress(prevSets, [], 10)).toBe("NEW");
    });

    it("should return READY TO INCREASE if all sets hit target max reps", () => {
      const prevSets = [{ weight: 100, reps: 8 }];
      const currentSets = [
        { weight: 100, reps: 10 },
        { weight: 100, reps: 10 },
      ];
      expect(evaluateProgress(prevSets, currentSets, 10)).toBe("READY TO INCREASE");
    });

    it("should return IMPROVED if max weight increased", () => {
      const prevSets = [{ weight: 100, reps: 5 }];
      const currentSets = [{ weight: 105, reps: 3 }];
      // Target max is 10, current didn't hit it
      expect(evaluateProgress(prevSets, currentSets, 10)).toBe("IMPROVED");
    });

    it("should return IMPROVED if max weight is matched but volume increased", () => {
      const prevSets = [
        { weight: 100, reps: 5 },
        { weight: 100, reps: 5 },
      ]; // Volume: 1000
      const currentSets = [
        { weight: 100, reps: 6 },
        { weight: 100, reps: 5 },
      ]; // Volume: 1100
      expect(evaluateProgress(prevSets, currentSets, 10)).toBe("IMPROVED");
    });

    it("should return MATCHED if max weight and volume are identical", () => {
      const prevSets = [
        { weight: 100, reps: 5 },
        { weight: 100, reps: 5 },
      ];
      const currentSets = [
        { weight: 100, reps: 5 },
        { weight: 100, reps: 5 },
      ];
      expect(evaluateProgress(prevSets, currentSets, 10)).toBe("MATCHED");
    });

    it("should return REGRESSED if max weight is same but volume decreased", () => {
      const prevSets = [
        { weight: 100, reps: 5 },
        { weight: 100, reps: 5 },
      ]; // Volume: 1000
      const currentSets = [
        { weight: 100, reps: 5 },
        { weight: 100, reps: 4 },
      ]; // Volume: 900
      expect(evaluateProgress(prevSets, currentSets, 10)).toBe("REGRESSED");
    });

    it("should return REGRESSED if max weight decreased (even if volume increased)", () => {
      const prevSets = [{ weight: 100, reps: 5 }]; // Max weight: 100, Volume: 500
      const currentSets = [
        { weight: 90, reps: 10 },
        { weight: 90, reps: 10 },
      ]; // Max weight: 90, Volume: 1800
      expect(evaluateProgress(prevSets, currentSets, 12)).toBe("REGRESSED");
    });
  });
});
