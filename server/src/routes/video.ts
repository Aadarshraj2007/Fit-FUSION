import { Router } from "express";
import { searchYouTubeVideos } from "../services/youtubeService";
import { asyncHandler } from "../utils/asyncHandler";
import { ensureAuth } from "../middleware/auth"; // optional: use if you want auth

const router = Router();

/**
 * GET /videos/search/:query
 * Returns YouTube videos for a workout name
 */
router.get(
  "/search/:query",
  ensureAuth, // remove if you want it public
  asyncHandler(async (req: any, res: any) => {
    const { query } = req.params;
    if (!query) return res.status(400).json({ error: "Query is required" });

    const videos = await searchYouTubeVideos(query);
    res.json(videos);
  })
);

export default router;