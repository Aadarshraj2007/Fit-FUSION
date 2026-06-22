import { z } from "zod";

export const requestOtpSchema = z.object({ email: z.string().email() });
export const verifyOtpSchema = z.object({ email: z.string().email(), code: z.string().length(6) });

export const planSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(0).optional(),
  duration: z.string().min(0).optional()
});

export const workoutSchema = z.object({
  name: z.string().min(1),
  sets: z.number().optional(),
  reps: z.string().optional(),
  details: z.string().optional(),
  week: z.number().optional(),
  day: z.string().optional(),
  description: z.string().optional(),
  difficulty: z.string().optional(),
  planId: z.number().optional()
});

export const threadSchema = z.object({ title: z.string().min(1), content: z.string().optional() });

export const challengeSchema = z.object({ title: z.string().min(1), description: z.string().optional() });

export const aiWorkoutSchema = z.object({ goal: z.string().min(1), preferences: z.string().optional() });
export const aiDietSchema = z.object({ goal: z.string().min(1), preferences: z.string().optional(), calories: z.number().optional() });

export const tipSchema = z.object({ text: z.string().min(1) });