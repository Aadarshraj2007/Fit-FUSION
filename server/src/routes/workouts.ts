import { Router } from "express";
import prisma from "../prisma";
import { ensureAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

/**
 * Create a new workout for a plan
 */
router.post("/:planId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { planId } = req.params;
  const { name, sets, reps, details, week, day } = req.body;

  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) return res.status(404).json({ error: "Plan not found" });
  if (plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  const workout = await prisma.workout.create({
    data: {
      planId,
      userId: req.user.id,
      name,
      sets,
      reps,
      details,
      week,
      day,
    },
  });

  res.json(workout);
}));

/**
 * Update an existing workout
 */
router.put("/:workoutId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { workoutId } = req.params;
  const { name, sets, reps, details, week, day, completed } = req.body;

  const workout = await prisma.workout.findUnique({ where: { id: workoutId } });
  if (!workout) return res.status(404).json({ error: "Workout not found" });

  const plan = await prisma.plan.findUnique({ where: { id: workout.planId } });
  if (!plan || plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  const updatedWorkout = await prisma.workout.update({
    where: { id: workoutId },
    data: { name, sets, reps, details, week, day, completed },
  });

  res.json(updatedWorkout);
}));

/**
 * Fetch today's workouts (correct week)
 * Must be above "/:workoutId" to avoid 404
 */
router.get("/today", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const userId = req.user.id;
  const dayIndex = new Date().getDay(); // 0 = Sunday
  const todayDay = `Day ${dayIndex === 0 ? 7 : dayIndex}`;

  const plans = await prisma.plan.findMany({
    where: { userId, isActive: true },
  });

  if (!plans.length) return res.json([]);

  const todayWorkouts: any[] = [];

  for (const plan of plans) {
    const startDate = plan.startDate;
    const diffInMs = new Date().getTime() - new Date(startDate).getTime();
    const daysSinceStart = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const currentWeek = 1 + Math.floor(daysSinceStart / 7);

    const workouts = await prisma.workout.findMany({
      where: {
        userId,
        planId: plan.id,
        day: todayDay,
        week: currentWeek,
      },
      orderBy: [{ createdAt: "asc" }],
    });

    const workoutsWithPlan = workouts.map(w => ({
      ...w,
      planTitle: plan.title || "Default Plan",
    }));

    todayWorkouts.push(...workoutsWithPlan);
  }

  todayWorkouts.sort((a, b) => (a.week ?? 0) - (b.week ?? 0));

  res.json(todayWorkouts);
}));

/**
 * Get all workouts for a plan
 */
router.get("/plan/:planId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { planId } = req.params;

  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) return res.status(404).json({ error: "Plan not found" });
  if (plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  const workouts = await prisma.workout.findMany({ where: { planId } });
  res.json(workouts);
}));

/**
 * Get single workout by ID
 */
router.get("/:workoutId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { workoutId } = req.params;

  const workout = await prisma.workout.findUnique({ where: { id: workoutId } });
  if (!workout) return res.status(404).json({ error: "Workout not found" });

  const plan = await prisma.plan.findUnique({ where: { id: workout.planId } });
  if (!plan || plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  res.json(workout);
}));

/**
 * Delete a workout
 */
router.delete("/:workoutId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { workoutId } = req.params;

  const workout = await prisma.workout.findUnique({ where: { id: workoutId } });
  if (!workout) return res.status(404).json({ error: "Workout not found" });

  const plan = await prisma.plan.findUnique({ where: { id: workout.planId } });
  if (!plan || plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  await prisma.workout.delete({ where: { id: workoutId } });
  res.json({ message: "Workout deleted" });
}));

/**
 * Mark workout complete
 */
router.post("/:workoutId/complete", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { workoutId } = req.params;

  const workout = await prisma.workout.findUnique({ where: { id: workoutId } });
  if (!workout || workout.userId !== req.user.id)
    return res.status(403).json({ error: "Unauthorized" });

  const updated = await prisma.workout.update({
    where: { id: workoutId },
    data: { completed: true },
  });

  res.json(updated);
}));

export default router;