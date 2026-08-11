/**
 * RepX — Utility Functions
 */

/**
 * Get the day of week as 0=Monday through 6=Sunday
 * JavaScript's getDay() returns 0=Sunday, so we convert
 */
export function getDayOfWeek(date: Date = new Date()): number {
  const jsDay = date.getDay(); // 0=Sunday, 1=Monday, ..., 6=Saturday
  return jsDay === 0 ? 6 : jsDay - 1; // Convert to 0=Monday, 6=Sunday
}

/**
 * Day names indexed by our 0=Monday convention
 */
export const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

/**
 * Format a date as a readable string
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

/**
 * Format duration in seconds to a human-readable string
 */
export function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  if (mins > 0) {
    return `${mins}m ${secs}s`;
  }
  return `${secs}s`;
}

/**
 * Format weight with unit
 */
export function formatWeight(kg: number): string {
  return `${kg} kg`;
}

/**
 * Calculate estimated 1RM using the Epley formula
 * Only meaningful for reps <= 10
 */
export function calculateEstimated1RM(weight: number, reps: number): number {
  if (reps <= 0 || weight <= 0) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

/**
 * Determine if all sets in a rep range have hit the upper bound
 * Used for progressive overload recommendations
 */
export function isReadyToIncreaseWeight(
  setReps: number[],
  targetRepsMax: number
): boolean {
  if (setReps.length === 0) return false;
  return setReps.every((reps) => reps >= targetRepsMax);
}

/**
 * Calculate total volume for an exercise
 */
export function calculateVolume(weight: number, totalReps: number): number {
  return Math.round(weight * totalReps * 10) / 10;
}

/**
 * Clamp a number between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * RIR labels
 */
export const RIR_LABELS: Record<number, string> = {
  0: "Failure",
  1: "~1 rep left",
  2: "~2 reps left",
  3: "~3 reps left",
  4: "~4 reps left",
};
