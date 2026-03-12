import { Router } from "express";
import { ensureAuth } from "../middleware/auth";
import prisma from "../prisma";

const router = Router();

/**
 * Leaderboard
 * Users are ranked by total completed challenges (score).
 * Badge is awarded based on score.
 */
router.get("/", ensureAuth, async (req, res, next) => {
  try {
    // Count completed challenges per user
    const completions = await prisma.challengeParticipant.groupBy({
      by: ["userId"],
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    });

    // Get user names + scores
    const leaderboard = await Promise.all(
      completions.map(async (entry) => {
        const user = await prisma.user.findUnique({
          where: { id: entry.userId },
        });
        const score = entry._count.id;

        // Badge system
        let badge = "🎯 Beginner";
        if (score >= 100) badge = "🥇 Gold";
        else if (score >= 50) badge = "🥈 Silver";
        else if (score >= 20) badge = "🥉 Bronze";

        return {
          id: user?.id,
          name: user?.name || "Anonymous",
          score,
          badge,
        };
      })
    );

    res.json(leaderboard);
  } catch (err) {
    next(err);
  }
});

export default router;