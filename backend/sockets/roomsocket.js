// // // src/sockets/roomsocket.js
// // import { Server } from "socket.io";
// // import redis from "../config/redis.js";
// // import createRoomStateModel from "../models/roomstate.js";
// // import createRoomService from "../services/roomservice.js";

// // const RoomStateModel = createRoomStateModel(redis);

// // /**
// //  * Initialize Room sockets
// //  * - httpServer: Node http.Server instance (NOT a Socket.IO Server)
// //  * - options: { path, cors } optional (defaults preserved)
// //  */
// // export function initRoomSockets(httpServer, { path = "/socket.io", cors = {} } = {}) {
// //   const io = new Server(httpServer, { path, cors });


// //   // create service with the io instance so service can broadcast
// //   const roomService = createRoomService(io);

// //   // Setup Redis subscriber for cross-node events (pattern subscribe)
// //   const sub = RoomStateModel.subscribeClient;
// //   (async () => {
// //     try {
// //       // psubscribe pattern like 'room:*:events'
// //       if (typeof sub.psubscribe === "function" && RoomStateModel.EVENTS_PATTERN) {
// //         await sub.psubscribe(RoomStateModel.EVENTS_PATTERN);
// //         console.log("[roomsocket] Redis psubscribed to pattern:", RoomStateModel.EVENTS_PATTERN);
// //       } else if (typeof sub.subscribe === "function" && RoomStateModel.EVENTS_PATTERN) {
// //         // fallback: try plain subscribe if psubscribe not available
// //         await sub.subscribe(RoomStateModel.EVENTS_PATTERN);
// //         console.log("[roomsocket] Redis subscribed to:", RoomStateModel.EVENTS_PATTERN);
// //       } else {
// //         console.warn("[roomsocket] Redis subscriber does not support subscribe/psubscribe");
// //       }
// //     } catch (err) {
// //       console.error("[roomsocket] Redis subscribe error:", err);
// //     }
// //   })();

// //   // Handle pattern messages forwarded by Redis
// //   sub.on("pmessage", (pattern, channel, message) => {
// //     try {
// //       const evt = JSON.parse(message);
// //       if (!evt || !evt.roomId) return;
// //       const roomId = String(evt.roomId);

// //       if (evt.type === "state_update") {
// //         io.to(roomId).emit("room:stateUpdated", { roomId, state: evt.state });
// //       } else if (evt.type === "cycle_transition" || evt.type === "cycleTransition") {
// //         io.to(roomId).emit("room:cycleTransition", { roomId, state: evt.state });
// //       } else if (evt.type === "chat_message") {
// //         io.to(roomId).emit("room:chatMessage", { roomId, message: evt.message });
// //       } else {
// //         // generic forward
// //         io.to(roomId).emit(evt.type || "room:event", evt);
// //       }
// //     } catch (e) {
// //       // ignore malformed messages but log once
// //       console.error("[roomsocket] Failed to handle pmessage:", e);
// //     }
// //   });

// //   // Also listen to simple 'message' if the client library uses subscribe() instead of psubscribe()
// //   sub.on("message", (channel, message) => {
// //     try {
// //       const evt = JSON.parse(message);
// //       if (!evt || !evt.roomId) return;
// //       io.to(String(evt.roomId)).emit(evt.type || "room:event", evt);
// //     } catch (e) {
// //       // ignore
// //     }
// //   });

// //   // Main connection handler
// //   io.on("connection", (socket) => {
// //     console.log("[roomsocket] client connected:", socket.id);

// //     // JOIN
// //     socket.on("joinRoom", async (roomId) => {
// //       try {
// //         if (!roomId) {
// //           socket.emit("room:error", { message: "roomId required" });
// //           return;
// //         }
// //         const id = String(roomId);
// //         await socket.join(id);
// //         await RoomStateModel.addClient?.(id, socket.id).catch(() => {});
// //         // fetch current state (or ensure default)
// //         const state = (await RoomStateModel.getRoomState(id)) || await roomService.ensureState(id);
// //         socket.emit("room:joined", { roomId: id, state });
// //         console.log(`[roomsocket] ${socket.id} joined room ${id}`);
// //       } catch (err) {
// //         console.error("[roomsocket] joinRoom error:", err);
// //         socket.emit("room:error", { message: err?.message || "Failed to join room" });
// //       }
// //     });

// //     // LEAVE
// //     socket.on("leaveRoom", async (roomId) => {
// //       try {
// //         const id = String(roomId);
// //         socket.leave(id);
// //         await RoomStateModel.removeClient?.(id, socket.id).catch(() => {});
// //         socket.emit("room:left", { roomId: id });
// //         console.log(`[roomsocket] ${socket.id} left room ${id}`);
// //       } catch (err) {
// //         // noop
// //       }
// //     });

// //     /* ----------------- Timer actions (server-authoritative) ----------------- */

// //     socket.on("room:startTimer", async (payload) => {
// //       try {
// //         const { roomId, userId, mode } = payload || {};
// //         const state = await roomService.startTimer(String(roomId), userId ?? null, mode ?? "work", Date.now());
// //         socket.emit("room:ok", { action: "started", state });
// //       } catch (err) {
// //         console.error("[roomsocket] startTimer error:", err);
// //         socket.emit("room:error", { message: err?.message || "Failed to start timer" });
// //       }
// //     });

// //     socket.on("room:pauseTimer", async (payload) => {
// //       try {
// //         const { roomId, userId } = payload || {};
// //         const state = await roomService.pauseTimer(String(roomId), userId ?? null, Date.now());
// //         socket.emit("room:ok", { action: "paused", state });
// //       } catch (err) {
// //         console.error("[roomsocket] pauseTimer error:", err);
// //         socket.emit("room:error", { message: err?.message || "Failed to pause timer" });
// //       }
// //     });

// //     socket.on("room:resumeTimer", async (payload) => {
// //       try {
// //         const { roomId, userId } = payload || {};
// //         const state = await roomService.resumeTimer(String(roomId), userId ?? null, Date.now());
// //         socket.emit("room:ok", { action: "resumed", state });
// //       } catch (err) {
// //         console.error("[roomsocket] resumeTimer error:", err);
// //         socket.emit("room:error", { message: err?.message || "Failed to resume timer" });
// //       }
// //     });

// //     socket.on("room:stopTimer", async (payload) => {
// //       try {
// //         const { roomId } = payload || {};
// //         const state = await roomService.stopTimer(String(roomId));
// //         socket.emit("room:ok", { action: "stopped", state });
// //       } catch (err) {
// //         console.error("[roomsocket] stopTimer error:", err);
// //         socket.emit("room:error", { message: err?.message || "Failed to stop timer" });
// //       }
// //     });

// //     // fallback: client broadcasts local state to other clients (not server-authoritative)
// //     socket.on("room:updateState", (payload) => {
// //       try {
// //         const { roomId } = payload || {};
// //         if (roomId) socket.to(String(roomId)).emit("room:stateUpdated", payload);
// //       } catch (e) { /* ignore */ }
// //     });

// //     // fallback: client notifies timer finished; server can handle authoritatively
// //     socket.on("room:timerFinished", async ({ roomId } = {}) => {
// //       try {
// //         await roomService.handleTimerFinished(String(roomId));
// //         socket.emit("room:ok", { action: "finished" });
// //       } catch (err) {
// //         console.error("[roomsocket] timerFinished error:", err);
// //         socket.emit("room:error", { message: err?.message || "Failed to handle timer finish" });
// //       }
// //     });

// //     // cleanup when socket disconnects
// //     socket.on("disconnect", async (reason) => {
// //       try {
// //         console.log("[roomsocket] disconnect", socket.id, "reason:", reason);
// //         // remove socket from any room client sets
// //         for (const r of socket.rooms) {
// //           // socket.rooms is a Set including socket.id; skip that
// //           if (r === socket.id) continue;
// //           await RoomStateModel.removeClient?.(r, socket.id).catch(() => {});
// //         }
// //       } catch (e) {
// //         // ignore cleanup errors
// //       }
// //     });
// //   });

// //   return io;
// // }
// // src/sockets/roomsocket.js
// import { Server } from "socket.io";
// import redis from "../config/redis.js";
// import createRoomStateModel from "../models/roomstate.js";
// import createRoomService from "../services/roomservice.js";

// const RoomStateModel = createRoomStateModel(redis);

// export function initRoomSockets(httpServer, { path = "/socket.io", cors = { origin: "*" } } = {}) {
//   const io = new Server(httpServer, { path, cors });
//   const roomService = createRoomService(io);

//   const sub = RoomStateModel.subscribeClient;
//   (async () => {
//     try {
//       if (typeof sub.psubscribe === "function" && RoomStateModel.EVENTS_PATTERN) {
//         await sub.psubscribe(RoomStateModel.EVENTS_PATTERN);
//         console.log("[roomsocket] Redis psubscribed to pattern:", RoomStateModel.EVENTS_PATTERN);
//       }
//     } catch (err) {
//       console.error("[roomsocket] Redis subscribe error:", err);
//     }
//   })();

//   sub.on("pmessage", (pattern, channel, message) => {
//     try {
//       const evt = JSON.parse(message);
//       if (!evt || !evt.roomId) return;
//       const roomId = String(evt.roomId);
//       if (evt.type === "state_update") {
//         io.to(roomId).emit("room:stateUpdated", { roomId, state: evt.state });
//       } else if (evt.type === "cycle_transition") {
//         io.to(roomId).emit("room:cycleTransition", { roomId, state: evt.state });
//       } else if (evt.type === "chat_message") {
//         io.to(roomId).emit("room:chatMessage", { roomId, message: evt.message });
//       } else {
//         io.to(roomId).emit(evt.type || "room:event", evt);
//       }
//     } catch (e) {
//       console.error("[roomsocket] pmessage error:", e);
//     }
//   });

//   // Debug: log when a socket attempts to connect (handshake)
//   io.use((socket, next) => {
//     try {
//       console.log("[roomsocket] middleware handshake for incoming socket:", {
//         id: socket.id,
//         handshake: socket.handshake && {
//           address: socket.handshake.address,
//           headers: socket.handshake.headers && {
//             origin: socket.handshake.headers.origin,
//             host: socket.handshake.headers.host,
//             "user-agent": socket.handshake.headers["user-agent"]
//           },
//           query: socket.handshake.query
//         }
//       });
//     } catch (e) { /* ignore */ }
//     next();
//   });

//   io.on("connection", (socket) => {
//     console.log("[roomsocket] client connected:", socket.id, "rooms:", Array.from(socket.rooms));

//     // Debug: log low-level engine packets (what engine.io receives)
//     try {
//       if (socket.conn && typeof socket.conn.on === "function") {
//         socket.conn.on("packet", (pkt) => {
//           // pkt: { type, data, nsp, id } — log safely
//           try {
//             console.log("[roomsocket] engine packet received:", JSON.stringify(pkt));
//           } catch (e) {
//             console.log("[roomsocket] engine packet (unserializable) received", pkt);
//           }
//         });
//       }
//     } catch (e) {
//       console.error("[roomsocket] failed to install packet listener", e);
//     }

//     // Debug: log all named events (onAny)
//     socket.onAny((event, ...args) => {
//       console.log(`[roomsocket] event <- ${event}`, args);
//     });

//     socket.on("joinRoom", async (roomId) => {
//       console.log("[roomsocket] joinRoom handler entered", roomId);
//       try {
//         if (!roomId) {
//           socket.emit("room:error", { message: "roomId required" });
//           return;
//         }
//         const id = String(roomId);
//         await socket.join(id);
//         await RoomStateModel.addClient?.(id, socket.id).catch(() => {});
//         const state = (await RoomStateModel.getRoomState(id)) || await roomService.ensureState(id);
//         socket.emit("room:joined", { roomId: id, state });
//         console.log(`[roomsocket] ${socket.id} joined room ${id}`);
//       } catch (err) {
//         console.error("[roomsocket] joinRoom error:", err);
//         socket.emit("room:error", { message: err?.message || "Failed to join room" });
//       }
//     });

//     socket.on("leaveRoom", async (roomId) => {
//       console.log("[roomsocket] leaveRoom handler entered", roomId);
//       try {
//         const id = String(roomId);
//         socket.leave(id);
//         await RoomStateModel.removeClient?.(id, socket.id).catch(() => {});
//         socket.emit("room:left", { roomId: id });
//       } catch (err) {
//         console.error("[roomsocket] leaveRoom error:", err);
//       }
//     });

//     // Timer actions...
//     socket.on("room:startTimer", async (payload) => {
//       console.log("[roomsocket] startTimer handler entered", payload);
//       try {
//         const state = await roomService.startTimer(String(payload.roomId), payload.userId ?? null, payload.mode ?? "work", Date.now());
//         socket.emit("room:ok", { action: "started", state });
//       } catch (err) {
//         console.error("[roomsocket] startTimer error:", err);
//         socket.emit("room:error", { message: err?.message || "Failed to start timer" });
//       }
//     });

//     socket.on("room:pauseTimer", async (payload) => {
//       console.log("[roomsocket] pauseTimer handler entered", payload);
//       try {
//         const state = await roomService.pauseTimer(String(payload.roomId), payload.userId ?? null, Date.now());
//         socket.emit("room:ok", { action: "paused", state });
//       } catch (err) {
//         console.error("[roomsocket] pauseTimer error:", err);
//         socket.emit("room:error", { message: err?.message || "Failed to pause timer" });
//       }
//     });

//     socket.on("room:resumeTimer", async (payload) => {
//       console.log("[roomsocket] resumeTimer handler entered", payload);
//       try {
//         const state = await roomService.resumeTimer(String(payload.roomId), payload.userId ?? null, Date.now());
//         socket.emit("room:ok", { action: "resumed", state });
//       } catch (err) {
//         console.error("[roomsocket] resumeTimer error:", err);
//         socket.emit("room:error", { message: err?.message || "Failed to resume timer" });
//       }
//     });

//     socket.on("room:stopTimer", async (payload) => {
//       console.log("[roomsocket] stopTimer handler entered", payload);
//       try {
//         const state = await roomService.stopTimer(String(payload.roomId));
//         socket.emit("room:ok", { action: "stopped", state });
//       } catch (err) {
//         console.error("[roomsocket] stopTimer error:", err);
//         socket.emit("room:error", { message: err?.message || "Failed to stop timer" });
//       }
//     });

//     socket.on("room:updateState", (payload) => {
//       try {
//         const { roomId } = payload || {};
//         if (roomId) socket.to(String(roomId)).emit("room:stateUpdated", payload);
//       } catch (e) { /* ignore */ }
//     });

//     socket.on("room:timerFinished", async ({ roomId } = {}) => {
//       console.log("[roomsocket] timerFinished handler entered", roomId);
//       try {
//         await roomService.handleTimerFinished(String(roomId));
//         socket.emit("room:ok", { action: "finished" });
//       } catch (err) {
//         console.error("[roomsocket] timerFinished error:", err);
//         socket.emit("room:error", { message: err?.message || "Failed to handle timer finish" });
//       }
//     });

//     socket.on("disconnect", async (reason) => {
//       console.log("[roomsocket] disconnect", socket.id, "reason:", reason);
//       try {
//         for (const r of socket.rooms) {
//           if (r === socket.id) continue;
//           await RoomStateModel.removeClient?.(r, socket.id).catch(() => {});
//         }
//       } catch (e) { /* ignore */ }
//     });
//   });

//   return io;
// }
// src/sockets/roomsocket.js
import { Server } from "socket.io";
import redis from "../config/redis.js";
import createRoomStateModel from "../models/roomstate.js";
import createRoomService from "../services/roomservice.js";

const RoomStateModel = createRoomStateModel(redis);

export function initRoomSockets(
  httpServer,
  { path = "/socket.io", cors = { origin: "*" } } = {},
) {
  const io = new Server(httpServer, { path, cors });
  const roomService = createRoomService(io);

  const sub = RoomStateModel.subscribeClient;

  // Setup Redis subscription
  (async () => {
    try {
      if (typeof sub.psubscribe === "function" && RoomStateModel.EVENTS_PATTERN) {
        await sub.psubscribe(RoomStateModel.EVENTS_PATTERN);
        console.log(
          "[roomsocket] Redis psubscribed to pattern:",
          RoomStateModel.EVENTS_PATTERN,
        );
      }
    } catch (err) {
      console.error("[roomsocket] Redis subscribe error:", err);
    }
  })();

  // Handle pattern messages forwarded by Redis
  sub.on("pmessage", (_pattern, _channel, message) => {
    try {
      const evt = JSON.parse(message);
      if (!evt || !evt.roomId) return;

      const roomId = String(evt.roomId);

      if (evt.type === "state_update") {
        io.to(roomId).emit("room:stateUpdated", { roomId, state: evt.state });
      } else if (evt.type === "cycle_transition") {
        io.to(roomId).emit("room:cycleTransition", { roomId, state: evt.state });
      } else if (evt.type === "chat_message") {
        io.to(roomId).emit("room:chatMessage", { roomId, message: evt.message });
      } else {
        io.to(roomId).emit(evt.type || "room:event", evt);
      }
    } catch (err) {
      console.error("[roomsocket] pmessage error:", err);
    }
  });

  // Debug: log when a socket attempts to connect (handshake)
  io.use((socket, next) => {
    try {
      console.log("[roomsocket] middleware handshake for incoming socket:", {
        id: socket.id,
        handshake: socket.handshake && {
          address: socket.handshake.address,
          headers: socket.handshake.headers && {
            origin: socket.handshake.headers.origin,
            host: socket.handshake.headers.host,
            "user-agent": socket.handshake.headers["user-agent"],
          },
          query: socket.handshake.query,
        },
      });
    } catch {
      // ignore logging errors
    }
    next();
  });

  io.on("connection", (socket) => {
    console.log(
      "[roomsocket] client connected:",
      socket.id,
      "rooms:",
      Array.from(socket.rooms),
    );

    // Debug: log low-level engine packets
    try {
      if (socket.conn && typeof socket.conn.on === "function") {
        socket.conn.on("packet", (pkt) => {
          try {
            console.log(
              "[roomsocket] engine packet received:",
              JSON.stringify(pkt),
            );
          } catch {
            console.log(
              "[roomsocket] engine packet (unserializable) received",
              pkt,
            );
          }
        });
      }
    } catch (err) {
      console.error("[roomsocket] failed to install packet listener", err);
    }

    // Debug: log all named events
    socket.onAny((event, ...args) => {
      console.log(`[roomsocket] event <- ${event}`, args);
    });

    socket.on("joinRoom", async (roomId) => {
      console.log("[roomsocket] joinRoom handler entered", roomId);
      try {
        if (!roomId) {
          socket.emit("room:error", { message: "roomId required" });
          return;
        }

        const id = String(roomId);
        await socket.join(id);
        await RoomStateModel.addClient?.(id, socket.id).catch(() => {});

        const state =
          (await RoomStateModel.getRoomState(id)) ||
          (await roomService.ensureState(id));

        socket.emit("room:joined", { roomId: id, state });
        console.log(`[roomsocket] ${socket.id} joined room ${id}`);
      } catch (err) {
        console.error("[roomsocket] joinRoom error:", err);
        socket.emit("room:error", {
          message: err?.message || "Failed to join room",
        });
      }
    });

    socket.on("leaveRoom", async (roomId) => {
      console.log("[roomsocket] leaveRoom handler entered", roomId);
      try {
        const id = String(roomId);
        socket.leave(id);
        await RoomStateModel.removeClient?.(id, socket.id).catch(() => {});
        socket.emit("room:left", { roomId: id });
      } catch (err) {
        console.error("[roomsocket] leaveRoom error:", err);
      }
    });

    socket.on("room:startTimer", async (payload) => {
      console.log("[roomsocket] startTimer handler entered", payload);
      try {
        const state = await roomService.startTimer(
          String(payload.roomId),
          payload.userId ?? null,
          payload.mode ?? "work",
          Date.now(),
        );
        socket.emit("room:ok", { action: "started", state });
      } catch (err) {
        console.error("[roomsocket] startTimer error:", err);
        socket.emit("room:error", {
          message: err?.message || "Failed to start timer",
        });
      }
    });

    socket.on("room:pauseTimer", async (payload) => {
      console.log("[roomsocket] pauseTimer handler entered", payload);
      try {
        const state = await roomService.pauseTimer(
          String(payload.roomId),
          payload.userId ?? null,
          Date.now(),
        );
        socket.emit("room:ok", { action: "paused", state });
      } catch (err) {
        console.error("[roomsocket] pauseTimer error:", err);
        socket.emit("room:error", {
          message: err?.message || "Failed to pause timer",
        });
      }
    });

    socket.on("room:resumeTimer", async (payload) => {
      console.log("[roomsocket] resumeTimer handler entered", payload);
      try {
        const state = await roomService.resumeTimer(
          String(payload.roomId),
          payload.userId ?? null,
          Date.now(),
        );
        socket.emit("room:ok", { action: "resumed", state });
      } catch (err) {
        console.error("[roomsocket] resumeTimer error:", err);
        socket.emit("room:error", {
          message: err?.message || "Failed to resume timer",
        });
      }
    });

    socket.on("room:stopTimer", async (payload) => {
      console.log("[roomsocket] stopTimer handler entered", payload);
      try {
        const state = await roomService.stopTimer(String(payload.roomId));
        socket.emit("room:ok", { action: "stopped", state });
      } catch (err) {
        console.error("[roomsocket] stopTimer error:", err);
        socket.emit("room:error", {
          message: err?.message || "Failed to stop timer",
        });
      }
    });

    socket.on("room:updateState", (payload) => {
      try {
        const { roomId } = payload || {};
        if (roomId) {
          socket.to(String(roomId)).emit("room:stateUpdated", payload);
        }
      } catch {
        // ignore
      }
    });

    socket.on("room:timerFinished", async ({ roomId } = {}) => {
      console.log("[roomsocket] timerFinished handler entered", roomId);
      try {
        await roomService.handleTimerFinished(String(roomId));
        socket.emit("room:ok", { action: "finished" });
      } catch (err) {
        console.error("[roomsocket] timerFinished error:", err);
        socket.emit("room:error", {
          message: err?.message || "Failed to handle timer finish",
        });
      }
    });

    socket.on("disconnect", async (reason) => {
      console.log("[roomsocket] disconnect", socket.id, "reason:", reason);
      try {
        for (const r of socket.rooms) {
          if (r === socket.id) continue;
          await RoomStateModel.removeClient?.(r, socket.id).catch(() => {});
        }
      } catch {
        // ignore cleanup errors
      }
    });
  });

  return io;
}
