import express from "express";
import {
  // room state
  updateRoomState,
  fetchRoomState,
  clearRoom,

  // leaderboard
  addLeaderboardScore,
  fetchLeaderboard,

  // presence
  markOnline,
  checkPresence,

  // chat
  sendChatMessage,
  fetchChat,

  // timer actions
  startTimer,
  pauseTimer,
  resumeTimer,
  stopTimer,
  timerFinished
} from "../controllers/roomController.js";

import {
  createRoomHandler,
  listRoomsHandler,
  getRoomHandler,
  updateRoomHandler,
  deleteRoomHandler
} from "../controllers/roommeta.js";

const router = express.Router();

/* ----------------------- ROOM META ----------------------- */
router.post("/rooms", createRoomHandler);                    // create room
router.get("/rooms", listRoomsHandler);                      // list rooms
router.get("/rooms/:roomId", getRoomHandler);                // get single room
router.put("/rooms/:roomId", updateRoomHandler);             // update meta
router.delete("/rooms/:roomId", deleteRoomHandler);          // delete room

/* ----------------------- ROOM STATE ----------------------- */
router.get("/rooms/:roomId/state", fetchRoomState);          // fetch current state
router.put("/rooms/:roomId/state", updateRoomState);         // override state
router.delete("/rooms/:roomId/state", clearRoom);            // clear state

/* ----------------------- TIMER ACTIONS ----------------------- */
router.post("/rooms/:roomId/timer/start", startTimer);       // start
router.post("/rooms/:roomId/timer/pause", pauseTimer);       // pause
router.post("/rooms/:roomId/timer/resume", resumeTimer);     // resume
router.post("/rooms/:roomId/timer/stop", stopTimer);         // stop
router.post("/rooms/:roomId/timer/finish", timerFinished);   // handle finish callback

/* ----------------------- LEADERBOARD ----------------------- */
router.post("/rooms/:roomId/leaderboard", addLeaderboardScore);
router.get("/rooms/:roomId/leaderboard", fetchLeaderboard);

/* ----------------------- PRESENCE ----------------------- */
router.post("/presence/:userId", markOnline);
router.get("/presence/:userId", checkPresence);

/* ----------------------- CHAT ----------------------- */
router.post("/rooms/:roomId/chat", sendChatMessage);
router.get("/rooms/:roomId/chat", fetchChat);

export default router;
