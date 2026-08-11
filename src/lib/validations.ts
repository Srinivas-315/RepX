import { z } from "zod/v4";

// ============================================
// Auth Validations
// ============================================

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters")
    .trim(),
  email: z.email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password must be at most 100 characters"),
});

// ============================================
// Workout Validations
// ============================================

export const logSetSchema = z.object({
  exerciseLogId: z.string().min(1),
  setNumber: z.number().int().min(1).max(10),
  reps: z.number().int().min(0).max(100).nullable(),
  weightKg: z.number().min(0).max(1000).nullable(),
  rir: z.number().int().min(0).max(4).nullable(),
});

export const completeWorkoutSchema = z.object({
  sessionId: z.string().min(1),
  notes: z.string().max(1000).optional(),
});

export const exerciseNotesSchema = z.object({
  exerciseLogId: z.string().min(1),
  notes: z.string().max(500),
});

// ============================================
// Types derived from schemas
// ============================================

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LogSetInput = z.infer<typeof logSetSchema>;
export type CompleteWorkoutInput = z.infer<typeof completeWorkoutSchema>;
export type ExerciseNotesInput = z.infer<typeof exerciseNotesSchema>;
