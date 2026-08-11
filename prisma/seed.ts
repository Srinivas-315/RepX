import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  console.log("Seeding database...");

  // 1. Create Exercise Library
  const exercises = [
    // PUSH
    { name: "Barbell Bench Press", primaryMuscle: "Chest", category: "compound", isCompound: true, equipment: "barbell" },
    { name: "Incline Dumbbell Press", primaryMuscle: "Chest", category: "compound", isCompound: true, equipment: "dumbbell" },
    { name: "Cable Fly", primaryMuscle: "Chest", category: "isolation", isCompound: false, equipment: "cable" },
    { name: "Cable Lateral Raise", primaryMuscle: "Shoulders", category: "isolation", isCompound: false, equipment: "cable" },
    { name: "Dumbbell Lateral Raise", primaryMuscle: "Shoulders", category: "isolation", isCompound: false, equipment: "dumbbell" },
    { name: "Overhead Triceps Extension", primaryMuscle: "Triceps", category: "isolation", isCompound: false, equipment: "cable" },
    { name: "Cable Triceps Pushdown", primaryMuscle: "Triceps", category: "isolation", isCompound: false, equipment: "cable" },
    { name: "Incline Barbell Press", primaryMuscle: "Chest", category: "compound", isCompound: true, equipment: "barbell" },
    { name: "Machine Chest Press", primaryMuscle: "Chest", category: "compound", isCompound: true, equipment: "machine" },
    { name: "Seated Dumbbell Shoulder Press", primaryMuscle: "Shoulders", category: "compound", isCompound: true, equipment: "dumbbell" },
    
    // PULL
    { name: "Pull-Ups", primaryMuscle: "Back", category: "compound", isCompound: true, equipment: "bodyweight" },
    { name: "Lat Pulldown", primaryMuscle: "Back", category: "compound", isCompound: true, equipment: "cable" },
    { name: "Barbell Row", primaryMuscle: "Back", category: "compound", isCompound: true, equipment: "barbell" },
    { name: "Chest-Supported Row", primaryMuscle: "Back", category: "compound", isCompound: true, equipment: "machine" },
    { name: "Straight-Arm Pulldown", primaryMuscle: "Back", category: "isolation", isCompound: false, equipment: "cable" },
    { name: "Reverse Pec Deck", primaryMuscle: "Shoulders", secondaryMuscles: "Back", category: "isolation", isCompound: false, equipment: "machine" },
    { name: "EZ-Bar Curl", primaryMuscle: "Biceps", category: "isolation", isCompound: false, equipment: "barbell" },
    { name: "Hammer Curl", primaryMuscle: "Biceps", category: "isolation", isCompound: false, equipment: "dumbbell" },
    { name: "One-Arm Dumbbell Row", primaryMuscle: "Back", category: "compound", isCompound: true, equipment: "dumbbell" },
    { name: "Seated Cable Row", primaryMuscle: "Back", category: "compound", isCompound: true, equipment: "cable" },
    { name: "Incline Dumbbell Curl", primaryMuscle: "Biceps", category: "isolation", isCompound: false, equipment: "dumbbell" },
    { name: "Preacher Curl", primaryMuscle: "Biceps", category: "isolation", isCompound: false, equipment: "machine" },
    
    // LEGS
    { name: "Back Squat", primaryMuscle: "Quadriceps", category: "compound", isCompound: true, equipment: "barbell" },
    { name: "Leg Press", primaryMuscle: "Quadriceps", category: "compound", isCompound: true, equipment: "machine" },
    { name: "Bulgarian Split Squat", primaryMuscle: "Quadriceps", category: "compound", isCompound: true, equipment: "dumbbell" },
    { name: "Leg Extension", primaryMuscle: "Quadriceps", category: "isolation", isCompound: false, equipment: "machine" },
    { name: "Lying Leg Curl", primaryMuscle: "Hamstrings", category: "isolation", isCompound: false, equipment: "machine" },
    { name: "Standing Calf Raise", primaryMuscle: "Calves", category: "isolation", isCompound: false, equipment: "machine" },
    { name: "Hanging Leg Raise", primaryMuscle: "Abs", category: "isolation", isCompound: false, equipment: "bodyweight" },
    { name: "Romanian Deadlift", primaryMuscle: "Hamstrings", category: "compound", isCompound: true, equipment: "barbell" },
    { name: "Hack Squat", primaryMuscle: "Quadriceps", category: "compound", isCompound: true, equipment: "machine" },
    { name: "Hip Thrust", primaryMuscle: "Glutes", category: "compound", isCompound: true, equipment: "barbell" },
    { name: "Seated Leg Curl", primaryMuscle: "Hamstrings", category: "isolation", isCompound: false, equipment: "machine" },
    { name: "Walking Lunges", primaryMuscle: "Quadriceps", category: "compound", isCompound: true, equipment: "dumbbell" },
    { name: "Seated Calf Raise", primaryMuscle: "Calves", category: "isolation", isCompound: false, equipment: "machine" },
    { name: "Cable Crunch", primaryMuscle: "Abs", category: "isolation", isCompound: false, equipment: "cable" },
  ];

  for (const ex of exercises) {
    await prisma.exercise.upsert({
      where: { name: ex.name },
      update: {},
      create: ex,
    });
  }
  console.log("Exercises seeded.");

  // We won't seed the default workout program globally here, 
  // because programs are tied to specific users. 
  // The default program will be created when a user registers.

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
