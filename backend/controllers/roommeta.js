// src/controllers/room.meta.controller.js
import * as RoomModel from "../models/roomModel.js";

/* Create room */
export const createRoomHandler = async (req, res) => {
  try {
    const payload = req.body;
    if (!payload || !payload.roomId) return res.status(400).json({ error: "roomId is required" });
    const room = await RoomModel.createRoom(payload);
    return res.status(201).json({ room });
  } catch (err) {
    console.error("createRoomHandler:", err);
    return res.status(400).json({ error: err.message || "Failed to create room" });
  }
};

/* List rooms */
export const listRoomsHandler = async (_req, res) => {
  try {
    const rooms = await RoomModel.listRooms();
    return res.json({ rooms });
  } catch (err) {
    console.error("listRoomsHandler:", err);
    return res.status(500).json({ error: "Failed to list rooms" });
  }
};

/* Get single room */
export const getRoomHandler = async (req, res) => {
  try {
    const { roomId } = req.params;
    const room = await RoomModel.getRoom(roomId);
    if (!room) return res.status(404).json({ error: "Room not found" });
    return res.json({ room });
  } catch (err) {
    console.error("getRoomHandler:", err);
    return res.status(500).json({ error: "Failed to fetch room" });
  }
};

/* Update room */
export const updateRoomHandler = async (req, res) => {
  try {
    const { roomId } = req.params;
    const updated = await RoomModel.updateRoom(roomId, req.body);
    return res.json({ room: updated });
  } catch (err) {
    console.error("updateRoomHandler:", err);
    return res.status(400).json({ error: err.message || "Failed to update room" });
  }
};

/* Delete room */
export const deleteRoomHandler = async (req, res) => {
  try {
    const { roomId } = req.params;
    await RoomModel.deleteRoom(roomId);
    return res.json({ message: "Room deleted" });
  } catch (err) {
    console.error("deleteRoomHandler:", err);
    return res.status(500).json({ error: "Failed to delete room" });
  }
};
