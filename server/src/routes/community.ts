import { Router } from "express";
import prisma from "../prisma";
import { ensureAuth } from "../middleware/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { validate } from "../middleware/validate";
import { threadSchema } from "../validators/schemas";

const router = Router();

// Create a thread
router.post(
  "/threads",
  ensureAuth,
  validate(threadSchema),
  asyncHandler(async (req: any, res: any) => {
    const thread = await prisma.thread.create({
      data: { ...req.body, userId: req.user.id },
    });
    res.json(thread);
  })
);

// Get all threads
router.get(
  "/threads",
  asyncHandler(async (req: any, res: any) => {
    const threads = await prisma.thread.findMany({
      include: { user: { select: { id: true, email: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json(threads);
  })
);

// Delete a thread (creator or admin)
router.delete(
  "/threads/:id",
  ensureAuth,
  asyncHandler(async (req: any, res: any) => {
    const { id } = req.params;
    const thread = await prisma.thread.findUnique({ where: { id } });
    if (!thread) return res.status(404).json({ message: "Thread not found" });

    // Only the creator or admin can delete
    if (thread.userId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await prisma.thread.delete({ where: { id } });
    res.json({ message: "Thread deleted successfully" });
  })
);

export default router;