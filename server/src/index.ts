import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import rateLimiter from "./middleware/rateLimiter";
import { errorHandler } from "./middleware/errorHandler";
import authRoutes from "./routes/auth";
import plansRoutes from "./routes/plans";
import dietRoutes from "./routes/diet";
import workoutsRoutes from "./routes/workouts";
import communityRoutes from "./routes/community";
import challengesRoutes from "./routes/challenges";
import leaderboardRoutes from "./routes/leaderboard";
import aiRoutes from "./routes/ai";
import tipsRoutes from "./routes/tips";
import videoRoutes from "./routes/video";
import { PORT } from "./config";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));
app.use(rateLimiter);

app.use("/plans", plansRoutes);
app.use("/diet", dietRoutes);
app.use("/auth", authRoutes);
app.use("/workouts", workoutsRoutes);
app.use("/community", communityRoutes);
app.use("/challenges", challengesRoutes);
app.use("/leaderboard", leaderboardRoutes);
app.use("/ai", aiRoutes);
app.use("/tips", tipsRoutes);
app.use("/videos", videoRoutes);

app.get("/api", (req, res) => res.json({ message: "Innovibe API (MySQL) running" }));

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Innovibe API running on port ${PORT}`);
});

//npm run dev used 