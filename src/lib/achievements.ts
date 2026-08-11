export const ACHIEVEMENT_TYPES = {
  FIRST_WORKOUT: "FIRST_WORKOUT",
  STREAK_3_DAY: "STREAK_3_DAY",
  STREAK_7_DAY: "STREAK_7_DAY",
  WORKOUTS_10: "WORKOUTS_10",
  WORKOUTS_25: "WORKOUTS_25",
  WORKOUTS_50: "WORKOUTS_50",
  FIRST_PR: "FIRST_PR",
  PRS_5: "PRS_5",
  PRS_10: "PRS_10",
  VOLUME_10K: "VOLUME_10K",
  VOLUME_50K: "VOLUME_50K",
  VOLUME_100K: "VOLUME_100K",
} as const;

export const ACHIEVEMENT_DEFINITIONS = [
  { id: ACHIEVEMENT_TYPES.FIRST_WORKOUT, name: "First Workout", description: "Complete your very first workout.", icon: "dumbbell" },
  { id: ACHIEVEMENT_TYPES.STREAK_3_DAY, name: "3-Day Streak", description: "Complete a workout on 3 consecutive days.", icon: "fire" },
  { id: ACHIEVEMENT_TYPES.STREAK_7_DAY, name: "7-Day Streak", description: "Complete a workout on 7 consecutive days.", icon: "fire" },
  { id: ACHIEVEMENT_TYPES.WORKOUTS_10, name: "10 Workouts", description: "Complete 10 total workouts.", icon: "activity" },
  { id: ACHIEVEMENT_TYPES.WORKOUTS_25, name: "25 Workouts", description: "Complete 25 total workouts.", icon: "activity" },
  { id: ACHIEVEMENT_TYPES.WORKOUTS_50, name: "50 Workouts", description: "Complete 50 total workouts.", icon: "activity" },
  { id: ACHIEVEMENT_TYPES.FIRST_PR, name: "First PR", description: "Hit your first personal record.", icon: "award" },
  { id: ACHIEVEMENT_TYPES.PRS_5, name: "5 PRs", description: "Hit 5 total personal records.", icon: "award" },
  { id: ACHIEVEMENT_TYPES.PRS_10, name: "10 PRs", description: "Hit 10 total personal records.", icon: "award" },
  { id: ACHIEVEMENT_TYPES.VOLUME_10K, name: "10,000 kg Volume", description: "Lift a total of 10,000 kg.", icon: "trending-up" },
  { id: ACHIEVEMENT_TYPES.VOLUME_50K, name: "50,000 kg Volume", description: "Lift a total of 50,000 kg.", icon: "trending-up" },
  { id: ACHIEVEMENT_TYPES.VOLUME_100K, name: "100,000 kg Volume", description: "Lift a total of 100,000 kg.", icon: "trending-up" },
];
