import { Router } from "express";
import prisma from "../prisma";
import { ensureAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { validate } from "../middleware/validate";
import { planSchema } from "../validators/schemas";

const router = Router();

/**
 * Create a new plan
 */
router.post(
  "/",
  ensureAuth,
  validate(planSchema),
  asyncHandler(async (req: any, res: any) => {
    const plan = await prisma.plan.create({
      data: { ...req.body, userId: req.user.id },
      include: { workouts: true, diet: true },
    });
    res.json(plan);
  })
);

/**
 * Get all plans with diets and workouts
 */
router.get(
  "/",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const plans = await prisma.plan.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      include: { workouts: true, diet: true },
    });
    res.json(plans);
  })
);

/**
 * Update a plan
 */
router.put(
  "/:id",
  ensureAuth,
  validate(planSchema),
  asyncHandler(async (req: any, res: any) => {
    const id = String(req.params.id);
    const existing = await prisma.plan.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id)
      return res.status(403).json({ error: "Unauthorized" });

    const updated = await prisma.plan.update({
      where: { id },
      data: req.body,
      include: { workouts: true, diet: true },
    });
    res.json(updated);
  })
);

/**
 * Toggle active/inactive status of a plan and update startDate if activating
 */
router.put(
  "/:id/active",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const id = String(req.params.id);
    const { active } = req.body; // expected: { active: true/false }

    const existing = await prisma.plan.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id)
      return res.status(403).json({ error: "Unauthorized" });

    // If activating the plan, update startDate to now
    const updatedData: any = { isActive: active };
    if (active && !existing.isActive) {
      updatedData.startDate = new Date();
    }

    const updated = await prisma.plan.update({
      where: { id },
      data: updatedData,
      include: { workouts: true, diet: true },
    });

    res.json(updated);
  })
);


/**
 * Delete a plan
 */
router.delete(
  "/:id",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const id = String(req.params.id);
    const existing = await prisma.plan.findUnique({ where: { id } });
    if (!existing || existing.userId !== req.user.id)
      return res.status(403).json({ error: "Unauthorized" });
    await prisma.plan.delete({ where: { id } });
    res.json({ message: "Deleted" });
  })
);

/**
 * Add a workout into a plan
 */
router.post(
  "/:id/workouts",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const { id } = req.params;
    const { name, sets, reps, details, week, day } = req.body;

    const plan = await prisma.plan.findUnique({ where: { id } });
    if (!plan || plan.userId !== req.user.id)
      return res.status(403).json({ error: "Unauthorized" });

    const workout = await prisma.workout.create({
      data: {
        name,
        sets,
        reps,
        details,
        week,
        day,
        userId: req.user.id,
        planId: id,
      },
    });

    res.json(workout);
  })
);

/**
 * Delete a workout from a plan
 */
router.delete(
  "/:planId/workouts/:workoutId",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const { planId, workoutId } = req.params;

    const workout = await prisma.workout.findUnique({ where: { id: workoutId } });
    if (!workout) return res.status(404).json({ error: "Workout not found" });

    const plan = await prisma.plan.findUnique({ where: { id: planId } });
    if (!plan || plan.userId !== req.user.id)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.workout.delete({ where: { id: workoutId } });
    res.json({ message: "Workout deleted" });
  })
);

export default router;