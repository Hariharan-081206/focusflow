
import { Router } from "express";
import {
  updateDailyAnalytics,
  getDailyAnalytics,
  getUserAnalyticsRange,
  deleteDailyAnalytics
} from "../controllers/analyticsController.js";

const router = Router();

router.post("/update", updateDailyAnalytics);


router.get("/:userId/:date", getDailyAnalytics);


router.get("/:userId", getUserAnalyticsRange);


router.delete("/:userId/:date", deleteDailyAnalytics);

export default router;
