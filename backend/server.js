// src/server.js
import http from "http";
import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import { connectDB } from "./config/db.js";
import redis from "./config/redis.js";
import { initRoomSockets } from "./sockets/roomsocket.js";
import { initRoomController } from "./controllers/roomController.js";

const PORT = process.env.PORT || 5000;

async function start() {
  console.log("\n🚀 Starting FocusFlow backend...\n");

  /* 1) MongoDB */
  try {
    await connectDB();
    console.log("✅ MongoDB connected successfully");
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  }

  /* 2) Redis */
  try {
    const pong = await redis.ping();
    console.log("✅ Redis connected — PING:", pong);
  } catch (err) {
    console.error("❌ Redis connection failed:", err.message);
    process.exit(1);
  }

  /* 3) Create HTTP server */
  const server = http.createServer(app);

  /* 4) Initialize Socket.io (ONLY INSIDE THIS FUNCTION) */
  const io = initRoomSockets(server);   // ✔ correct

  /* 5) Initialize controller services */
  initRoomController(io);

  /* 6) Start server */
  server.listen(PORT, () => {
    console.log(`🌐 Server running on http://localhost:${PORT}`);
    console.log("🔌 Socket.io is ready");
  });
}

start().catch((err) => {
  console.error("🔥 Server failed:", err);
  process.exit(1);
});
