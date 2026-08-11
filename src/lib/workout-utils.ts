export type SetPerformance = {
  weight: number;
  reps: number;
};

export type ProgressResult =
  | "NEW"
  | "IMPROVED"
  | "MATCHED"
  | "REGRESSED"
  | "READY TO INCREASE";

/**
 * Calculate total volume for an array of sets.
 * Volume = sum(weight * reps) for all sets.
 */
export function calculateWorkoutVolume(sets: SetPerformance[]): number {
  return sets.reduce((total, set) => total + set.weight * set.reps, 0);
}

/**
 * Find the maximum weight used across all sets.
 */
export function getMaxWeight(sets: SetPerformance[]): number {
  if (sets.length === 0) return 0;
  return Math.max(...sets.map((s) => s.weight));
}

/**
 * Find the maximum reps performed across all sets.
 */
export function getMaxReps(sets: SetPerformance[]): number {
  if (sets.length === 0) return 0;
  return Math.max(...sets.map((s) => s.reps));
}

/**
 * Evaluate progress compared to a previous session.
 *
 * PROGRESSION LOGIC:
 * 1. If there is no previous data -> "NEW"
 * 2. If the current sets hit the target max reps across ALL sets -> "READY TO INCREASE"
 *    (This means they should increase the weight next time).
 * 3. If max weight increased OR (max weight is same AND volume increased) -> "IMPROVED"
 * 4. If max weight and volume are identical -> "MATCHED"
 * 5. Otherwise -> "REGRESSED"
 */
export function evaluateProgress(
  previousSets: SetPerformance[],
  currentSets: SetPerformance[],
  targetRepsMax: number
): ProgressResult {
  if (currentSets.length === 0) return "NEW";

  // Check if they are ready to increase weight
  const allSetsHitMaxReps = currentSets.every((s) => s.reps >= targetRepsMax);
  if (allSetsHitMaxReps) {
    return "READY TO INCREASE";
  }

  if (previousSets.length === 0) return "NEW";

  const prevMaxWeight = getMaxWeight(previousSets);
  const currMaxWeight = getMaxWeight(currentSets);

  const prevVolume = calculateWorkoutVolume(previousSets);
  const currVolume = calculateWorkoutVolume(currentSets);

  if (currMaxWeight > prevMaxWeight) {
    return "IMPROVED";
  }

  if (currMaxWeight === prevMaxWeight) {
    if (currVolume > prevVolume) return "IMPROVED";
    if (currVolume === prevVolume) return "MATCHED";
  }

  return "REGRESSED";
}
