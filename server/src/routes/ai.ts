import { Router } from "express";
import { ensureAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { validate } from "../middleware/validate";
import { aiWorkoutSchema, aiDietSchema } from "../validators/schemas";
import { generateWorkout, generateDiet } from "../services/aiService";

const router = Router();

// AI Workout Route
router.post(
  "/workout",
  ensureAuth,
  validate(aiWorkoutSchema),
  asyncHandler(async (req: any, res: any) => {
    const { goal, preferences } = req.body;

    if (!goal?.trim()) {
      return res.status(400).json({ error: "Goal is required" });
    }

    const plan = await generateWorkout(goal, preferences);

    if (plan.error) {
      return res.status(500).json({ error: "AI failed to generate valid workout plan" });
    }

    res.json({ plan });
  })
);

// AI Diet Route
router.post(
  "/diet",
  ensureAuth,
  validate(aiDietSchema),
  asyncHandler(async (req: any, res: any) => {
    const { goal, preferences, calories } = req.body;

    if (!goal?.trim()) {
      return res.status(400).json({ error: "Goal is required" });
    }

    const plan = await generateDiet(goal, preferences, calories);

    if (plan.error) {
      return res.status(500).json({ error: "AI failed to generate valid diet plan" });
    }

    res.json({ plan });
  })
);

export default router;