import { Router } from "express";
import prisma from "../prisma";
import { ensureAuth } from "../middleware/auth";
import asyncHandler from "../utils/asyncHandler";

const router = Router();

// Get all tips
router.get(
  "/",
  asyncHandler(async (_req: any, res: { json: (arg0: ({ user: { id: string; name: string | null; }; } & { id: number; content: string; userId: string; createdAt: Date; })[]) => void; }) => {
    const tips = await prisma.tip.findMany({
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json(tips);
  })
);

// Create tip (admin only)
router.post(
  "/",
  ensureAuth,
  asyncHandler(async (req: any, res: { status: (arg0: number) => { (): any; new(): any; json: { (arg0: { message: string; }): any; new(): any; }; }; json: (arg0: { user: { id: string; name: string | null; }; } & { id: number; content: string; userId: string; createdAt: Date; }) => void; }) => {
    const { content, title } = req.body; // optional title
    if (req.user.role !== "admin") return res.status(403).json({ message: "Unauthorized" });

    const tip = await prisma.tip.create({
      data: {
        content,
        userId: req.user.id,
      },
      include: { user: { select: { id: true, name: true } } },
    });

    res.json(tip);
  })
);

// Delete tip (admin or owner)
router.delete(
  "/:id",
  ensureAuth,
  asyncHandler(async (req: any, res: { status: (arg0: number) => { (): any; new(): any; json: { (arg0: { message: string; }): any; new(): any; }; }; json: (arg0: { message: string; }) => void; }) => {
    const id = Number(req.params.id);
    const tip = await prisma.tip.findUnique({ where: { id } });

    if (!tip) return res.status(404).json({ message: "Tip not found" });
    if (req.user.role !== "admin" && req.user.id !== tip.userId)
      return res.status(403).json({ message: "Unauthorized" });

    await prisma.tip.delete({ where: { id } });
    res.json({ message: "Deleted" });
  })
);

export default router;