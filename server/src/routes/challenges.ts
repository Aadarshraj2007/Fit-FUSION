import { Router } from "express";
import prisma from "../prisma";
import { ensureAuth } from "../middleware/auth";
import asyncHandler from "../utils/asyncHandler";

const router = Router();

// Utility function to check if user is admin
const isAuthorized = (user: any) => user.role === "admin";

/**
 * GET all challenges
 */
router.get(
  "/",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const challenges = await prisma.challenge.findMany({
      include: { participants: true },
    });
    res.json(challenges);
  })
);

/**
 * POST create a new challenge
 */
router.post(
  "/",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    if (!isAuthorized(req.user)) return res.status(403).json({ message: "Unauthorized" });

    const { title, description } = req.body;
    const challenge = await prisma.challenge.create({
      data: {
        title,
        description,
        createdById: req.user.id,
      },
    });

    res.json(challenge);
  })
);

/**
 * PUT update challenge
 */
router.put(
  "/:id",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    if (!isAuthorized(req.user)) return res.status(403).json({ message: "Unauthorized" });

    const { id } = req.params;
    const { title, description } = req.body;

    const updated = await prisma.challenge.update({
      where: { id },
      data: { title, description },
    });

    res.json(updated);
  })
);

/**
 * DELETE challenge
 */
router.delete(
  "/:id",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    if (!isAuthorized(req.user)) return res.status(403).json({ message: "Unauthorized" });

    const { id } = req.params;
    try {
      // Cascade will delete participants automatically
      await prisma.challenge.delete({ where: { id } });
      res.json({ message: "Challenge and its participants deleted successfully" });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ message: "Failed to delete challenge" });
    }
  })
);

/**
 * POST join challenge
 */
router.post(
  "/:id/join",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const { id } = req.params;
    await prisma.challengeParticipant.create({
      data: {
        userId: req.user.id,
        challengeId: id,
        completed: false,
      },
    });
    res.json({ message: "Joined challenge" });
  })
);

/**
 * POST complete challenge
 */
router.post(
  "/:id/complete",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const { id } = req.params;
    await prisma.challengeParticipant.updateMany({
      where: { userId: req.user.id, challengeId: id },
      data: { completed: true },
    });
    res.json({ message: "Challenge marked as completed" });
  })
);

/**
 * GET leaderboard
 */
router.get(
  "/leaderboard",
  ensureAuth,
  asyncHandler(async (_req: any, res: any) => {
    const leaderboard = await prisma.challengeParticipant.groupBy({
      by: ["userId"],
      where: { completed: true },
      _count: { completed: true },
      orderBy: { _count: { completed: "desc" } },
    });

    const leaders = await Promise.all(
      leaderboard.map(async (entry) => {
        const user = await prisma.user.findUnique({
          where: { id: entry.userId },
          select: { id: true, name: true },
        });
        return {
          id: user?.id || entry.userId,
          name: user?.name || "Anonymous",
          completedChallenges: entry._count.completed,
        };
      })
    );

    res.json(leaders);
  })
);

export default router;