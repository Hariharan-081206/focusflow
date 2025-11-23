import redis from "../config/redis.js";
import createRoomStateModel from "../models/roomstate.js";
import createRoomService from "../services/roomservice.js";

const RoomState = createRoomStateModel(redis);
let roomService = null;

export function initRoomController(io) {
  roomService = createRoomService(io);
  return {
    updateRoomState,
    fetchRoomState,
    clearRoom,
    addLeaderboardScore,
    fetchLeaderboard,
    markOnline,
    checkPresence,
    sendChatMessage,
    fetchChat,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    timerFinished
  };
}

/* Room state endpoints */
export const updateRoomState = async (req, res) => {
  try {
    const { roomId } = req.params;
    if (!roomId) return res.status(400).json({ error: "roomId required" });
    const state = req.body || {};
    await RoomState.setRoomState(roomId, state);
    if (RoomState.publishRoomEvent) {
      await RoomState.publishRoomEvent(roomId, { type: "state_update", state });
    }
    return res.status(200).json({ message: "Room state updated" });
  } catch (err) {
    console.error("updateRoomState:", err);
    return res.status(500).json({ error: "Failed to update room state" });
  }
};

export const fetchRoomState = async (req, res) => {
  try {
    const { roomId } = req.params;
    if (!roomId) return res.status(400).json({ error: "roomId required" });
    const data = await RoomState.getRoomState(roomId);
    if (!data) return res.status(404).json({ state: null, message: "No state found" });
    return res.status(200).json({ state: data });
  } catch (err) {
    console.error("fetchRoomState:", err);
    return res.status(500).json({ error: "Failed to fetch room state" });
  }
};

export const clearRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    if (!roomId) return res.status(400).json({ error: "roomId required" });
    await RoomState.clearRoomState(roomId);
    return res.status(200).json({ message: "Room state cleared" });
  } catch (err) {
    console.error("clearRoom:", err);
    return res.status(500).json({ error: "Failed to clear room state" });
  }
};

/* Leaderboard */
export const addLeaderboardScore = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { userId, minutes } = req.body;
    if (!roomId) return res.status(400).json({ error: "roomId required" });
    if (!userId || typeof minutes !== "number") return res.status(400).json({ error: "userId and numeric minutes required" });

    await RoomState.incrLeaderboard(roomId, userId, minutes);
    return res.status(200).json({ message: "Leaderboard updated" });
  } catch (err) {
    console.error("addLeaderboardScore:", err);
    return res.status(500).json({ error: "Failed to update leaderboard" });
  }
};

export const fetchLeaderboard = async (req, res) => {
  try {
    const { roomId } = req.params;
    if (!roomId) return res.status(400).json({ error: "roomId required" });
    const top = await RoomState.getTopLeaderboard(roomId);
    return res.status(200).json({ leaderboard: top });
  } catch (err) {
    console.error("fetchLeaderboard:", err);
    return res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
};

/* Presence */
export const markOnline = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ error: "userId required" });
    await RoomState.markPresence(userId);
    return res.status(200).json({ message: "Presence marked" });
  } catch (err) {
    console.error("markOnline:", err);
    return res.status(500).json({ error: "Failed to mark presence" });
  }
};

export const checkPresence = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ error: "userId required" });
    const present = await RoomState.isPresent(userId);
    return res.status(200).json({ present });
  } catch (err) {
    console.error("checkPresence:", err);
    return res.status(500).json({ error: "Failed to check presence" });
  }
};

/* Chat */
export const sendChatMessage = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { messageObj } = req.body;
    if (!roomId) return res.status(400).json({ error: "roomId required" });
    if (!messageObj || typeof messageObj !== "object") return res.status(400).json({ error: "messageObj (object) required" });

    await RoomState.pushChatMessage(roomId, messageObj);
    if (RoomState.publishRoomEvent) {
      await RoomState.publishRoomEvent(roomId, { type: "chat_message", message: messageObj });
    }
    return res.status(200).json({ message: "Chat message added" });
  } catch (err) {
    console.error("sendChatMessage:", err);
    return res.status(500).json({ error: "Failed to add chat message" });
  }
};

export const fetchChat = async (req, res) => {
  try {
    const { roomId } = req.params;
    if (!roomId) return res.status(400).json({ error: "roomId required" });
    const messages = await RoomState.getRecentChat(roomId);
    return res.status(200).json({ chat: messages });
  } catch (err) {
    console.error("fetchChat:", err);
    return res.status(500).json({ error: "Failed to fetch chat" });
  }
};

/* ---------------------- Timer endpoints (use the service) ---------------------- */

export const startTimer = async (req, res) => {
  try {
    if (!roomService) return res.status(500).json({ error: "Service not initialized" });
    const { roomId } = req.params;
    const userId = req.user?.id ?? req.body.userId ?? null;
    const mode = req.body?.mode ?? "work";
    const state = await roomService.startTimer(roomId, userId, mode, Date.now());
    return res.status(200).json({ state });
  } catch (err) {
    console.error("startTimer:", err);
    return res.status(500).json({ error: err.message || "Failed to start timer" });
  }
};

export const pauseTimer = async (req, res) => {
  try {
    if (!roomService) return res.status(500).json({ error: "Service not initialized" });
    const { roomId } = req.params;
    const userId = req.user?.id ?? req.body.userId ?? null;
    const state = await roomService.pauseTimer(roomId, userId, Date.now());
    return res.status(200).json({ state });
  } catch (err) {
    console.error("pauseTimer:", err);
    return res.status(500).json({ error: err.message || "Failed to pause timer" });
  }
};

export const resumeTimer = async (req, res) => {
  try {
    if (!roomService) return res.status(500).json({ error: "Service not initialized" });
    const { roomId } = req.params;
    const userId = req.user?.id ?? req.body.userId ?? null;
    const state = await roomService.resumeTimer(roomId, userId, Date.now());
    return res.status(200).json({ state });
  } catch (err) {
    console.error("resumeTimer:", err);
    return res.status(500).json({ error: err.message || "Failed to resume timer" });
  }
};

export const stopTimer = async (req, res) => {
  try {
    if (!roomService) return res.status(500).json({ error: "Service not initialized" });
    const { roomId } = req.params;
    const state = await roomService.stopTimer(roomId);
    return res.status(200).json({ state });
  } catch (err) {
    console.error("stopTimer:", err);
    return res.status(500).json({ error: err.message || "Failed to stop timer" });
  }
};

export const timerFinished = async (req, res) => {
  try {
    if (!roomService) return res.status(500).json({ error: "Service not initialized" });
    const { roomId } = req.params;
    await roomService.handleTimerFinished(roomId);
    return res.status(200).json({ message: "Handled timer finish" });
  } catch (err) {
    console.error("timerFinished:", err);
    return res.status(500).json({ error: err.message || "Failed to handle finish" });
  }
};
