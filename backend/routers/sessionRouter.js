import { Router } from "express";
import {
  addSession,
  fetchUserSessions,
  getSessionById,
  getUserSessionsRange,
  deleteSession,
  getUserStats
} from "../controllers/sessionController.js";

const router = Router();

router.post("/", addSession);
router.get("/:userId", fetchUserSessions);
router.get("/:userId/range", getUserSessionsRange);
router.get("/:userId/stats", getUserStats);
router.get("/id/:id", getSessionById);
router.delete("/:id", deleteSession);

export default router;
