import { Router } from "express";
import prisma from "../prisma";
import { ensureAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

/**
 * Create a new diet for a plan
 */
router.post("/:planId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { planId } = req.params;
  const { goal, preferences, calories, meals } = req.body;

  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) return res.status(404).json({ error: "Plan not found" });
  if (plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  const diet = await prisma.diet.create({
    data: {
      planId,
      goal,
      preferences: preferences || null,
      calories: calories || null,
      meals: Array.isArray(meals) ? meals : [],
    },
  });

  res.json(diet);
}));

/**
 * Update an existing diet
 */
router.put("/:dietId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { dietId } = req.params;
  const { goal, preferences, calories, meals } = req.body;

  const diet = await prisma.diet.findUnique({ where: { id: dietId } });
  if (!diet) return res.status(404).json({ error: "Diet not found" });

  const plan = await prisma.plan.findUnique({ where: { id: diet.planId } });
  if (!plan || plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  const updatedDiet = await prisma.diet.update({
    where: { id: dietId },
    data: {
      goal,
      preferences: preferences || null,
      calories: calories || null,
      meals: Array.isArray(meals) ? meals : [],
    },
  });

  res.json(updatedDiet);
}));

/**
 * Get all diets for a plan
 */
router.get("/plan/:planId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { planId } = req.params;

  const plan = await prisma.plan.findUnique({ where: { id: planId } });
  if (!plan) return res.status(404).json({ error: "Plan not found" });
  if (plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  const diets = await prisma.diet.findMany({ where: { planId } });
  res.json(diets);
}));

/**
 * Get single diet by ID
 */
router.get("/:dietId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { dietId } = req.params;

  const diet = await prisma.diet.findUnique({ where: { id: dietId } });
  if (!diet) return res.status(404).json({ error: "Diet not found" });

  const plan = await prisma.plan.findUnique({ where: { id: diet.planId } });
  if (!plan || plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  res.json(diet);
}));

/**
 * Delete a diet
 */
router.delete("/:dietId", ensureAuth, asyncHandler(async (req: any, res: any) => {
  const { dietId } = req.params;

  const diet = await prisma.diet.findUnique({ where: { id: dietId } });
  if (!diet) return res.status(404).json({ error: "Diet not found" });

  const plan = await prisma.plan.findUnique({ where: { id: diet.planId } });
  if (!plan || plan.userId !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

  await prisma.diet.delete({ where: { id: dietId } });
  res.json({ message: "Diet deleted" });
}));

export default router;