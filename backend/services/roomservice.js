
// import redis from "../config/redis.js";
// import createRoomStateModel from "../models/roomstate.js"; // path as above
// import { getRoom } from "../models/roomModel.js";
// import SessionModel from "../models/sessionModel.js"; // add if you want session persistence

// const RoomStateModel = createRoomStateModel(redis);

// export default function createRoomService(io = null) {
//   const timers = new Map(); // local timers map (single-node convenience)

//   function _scheduleLocalTimeout(roomId, endTs) {
//     if (timers.has(roomId)) {
//       clearTimeout(timers.get(roomId));
//       timers.delete(roomId);
//     }
//     const delay = Math.max(0, endTs - Date.now());
//     const t = setTimeout(async () => {
//       try {
//         await handleTimerFinished(roomId);
//       } catch (err) {
//         console.error("handleTimerFinished error", err);
//       }
//     }, delay);
//     timers.set(roomId, t);
//   }

//   async function ensureState(roomId, ownerId = null, settings = {}) {
//     let s = await RoomStateModel.getRoomState(roomId);
//     if (s) return s;
//     // merge defaults with meta if present
//     const meta = await getRoom(roomId).catch(() => null);
//     const defaultSettings = (meta && meta.settings) || {
//       workSec: 25 * 60,
//       shortBreakSec: 5 * 60,
//       longBreakSec: 15 * 60,
//       cyclesBeforeLong: 4
//     };
//     const state = {
//       mode: "idle",
//       startTs: null,
//       endTs: null,
//       durationSec: 0,
//       isRunning: false,
//       completedPomodoros: 0,
//       longBreakInterval: defaultSettings.cyclesBeforeLong || 4,
//       autoStartNext: false,
//       currentCycle: 0,
//       settings: defaultSettings,
//       ownerId: ownerId ? String(ownerId) : (meta ? meta.owner : null),
//       roomId: String(roomId)
//     };
//     await RoomStateModel.setRoomState(roomId, state);
//     return state;
//   }

//   async function startTimer(roomId, userId = null, mode = "work", now = Date.now()) {
//     const state = (await RoomStateModel.getRoomState(roomId)) || await ensureState(roomId, userId);
//     if (state.isRunning) return state;

//     // decide duration
//     const durationSec = (state.settings && state.settings[mode === "work" ? "workSec" : (mode === "long_break" ? "longBreakSec" : "shortBreakSec")]) || state.durationSec || 25*60;

//     state.mode = mode === "idle" ? "work" : mode;
//     state.isRunning = true;
//     state.startTs = now;
//     state.endTs = now + durationSec * 1000;
//     state.durationSec = durationSec;
//     // persist
//     await RoomStateModel.setRoomState(roomId, state);
//     // publish event
//     await RoomStateModel.publishRoomEvent?.(roomId, { type: "state_update", state }).catch(()=>{});
//     if (io) io.to(String(roomId)).emit("room:stateUpdated", { roomId, state });

//     // schedule local finish
//     _scheduleLocalTimeout(roomId, state.endTs);
//     return state;
//   }

//   async function pauseTimer(roomId, userId = null, now = Date.now()) {
//     const state = await RoomStateModel.getRoomState(roomId);
//     if (!state || !state.isRunning) return state;
//     const remainingMs = Math.max(0, state.endTs - now);
//     state.isRunning = false;
//     state.remainingMs = remainingMs;
//     state.startTs = null;
//     state.endTs = null;
//     await RoomStateModel.setRoomState(roomId, state);
//     await RoomStateModel.publishRoomEvent?.(roomId, { type: "state_update", state }).catch(()=>{});
//     if (io) io.to(String(roomId)).emit("room:stateUpdated", { roomId, state });
//     if (timers.has(roomId)) {
//       clearTimeout(timers.get(roomId));
//       timers.delete(roomId);
//     }
//     return state;
//   }

//   async function resumeTimer(roomId, userId = null, now = Date.now()) {
//     const state = await RoomStateModel.getRoomState(roomId);
//     if (!state || state.isRunning) return state;
//     const remainingMs = state.remainingMs ?? (state.durationSec ? state.durationSec * 1000 : (state.settings?.workSec * 1000));
//     state.isRunning = true;
//     state.startTs = now;
//     state.endTs = now + remainingMs;
//     state.durationSec = Math.round(remainingMs / 1000);
//     delete state.remainingMs;
//     await RoomStateModel.setRoomState(roomId, state);
//     await RoomStateModel.publishRoomEvent?.(roomId, { type: "state_update", state }).catch(()=>{});
//     if (io) io.to(String(roomId)).emit("room:stateUpdated", { roomId, state });
//     _scheduleLocalTimeout(roomId, state.endTs);
//     return state;
//   }

//   async function stopTimer(roomId) {
//     const state = await RoomStateModel.getRoomState(roomId);
//     if (!state) return state;
//     state.isRunning = false;
//     state.startTs = null;
//     state.endTs = null;
//     state.remainingMs = null;
//     await RoomStateModel.setRoomState(roomId, state);
//     await RoomStateModel.publishRoomEvent?.(roomId, { type: "state_update", state }).catch(()=>{});
//     if (io) io.to(String(roomId)).emit("room:stateUpdated", { roomId, state });
//     if (timers.has(roomId)) { clearTimeout(timers.get(roomId)); timers.delete(roomId); }
//     return state;
//   }

//   async function handleTimerFinished(roomId) {
//     const lockKey = `room:${roomId}:lock`;
//     const lockVal = `${process.pid}-${Date.now()}`;
//     // short lock to avoid double-processing
//     const got = await redis.set(lockKey, lockVal, "NX", "PX", 5000);
//     if (!got) return; // another node handling it

//     try {
//       const state = await RoomStateModel.getRoomState(roomId);
//       if (!state) return;
//       // compute durations and save session
//       const startTsNum = state.startTs ? Number(state.startTs) : null;
//       const endTsNum = state.endTs ? Number(state.endTs) : Date.now();
//       const durationSec = startTsNum ? Math.round((endTsNum - startTsNum) / 1000) : state.durationSec || 0;

//       // attempt to persist session if model exists (best-effort)
//       try {
//         if (SessionModel && SessionModel.create) {
//           await SessionModel.create({
//             roomId,
//             userId: null,
//             mode: state.mode,
//             startTs: startTsNum ? new Date(startTsNum) : null,
//             endTs: new Date(endTsNum),
//             durationSec
//           });
//         }
//       } catch (e) {
//         console.error("session save failed:", e);
//       }

//       // auto-cycle logic
//       if (state.mode === "work") {
//         state.currentCycle = (state.currentCycle || 0) + 1;
//         const cyclesBeforeLong = state.settings?.cyclesBeforeLong ?? state.longBreakInterval ?? 4;
//         state.mode = (state.currentCycle % cyclesBeforeLong === 0) ? "long_break" : "short_break";
//       } else {
//         state.mode = "work";
//       }

//       state.isRunning = false;
//       state.startTs = null;
//       state.endTs = null;
//       state.remainingMs = null;

//       await RoomStateModel.setRoomState(roomId, state);
//       await RoomStateModel.publishRoomEvent?.(roomId, { type: "cycle_transition", state }).catch(()=>{});
//       if (io) io.to(String(roomId)).emit("room:cycleTransition", { roomId, state });
//     } finally {
//       await redis.del(lockKey).catch(()=>{});
//       if (timers.has(roomId)) { clearTimeout(timers.get(roomId)); timers.delete(roomId); }
//     }
//   }

//   return {
//     ensureState,
//     startTimer,
//     pauseTimer,
//     resumeTimer,
//     stopTimer,
//     handleTimerFinished
//   };
// }

// src/services/roomservice.js
import redis from "../config/redis.js";
import createRoomStateModel from "../models/roomstate.js";
import { getRoom } from "../models/roomModel.js";
import SessionModel from "../models/sessionModel.js";

const RoomStateModel = createRoomStateModel(redis);

export default function createRoomService(io = null) {
  const timers = new Map(); // local timers map (single-node convenience)

  function _scheduleLocalTimeout(roomId, endTs) {
    if (timers.has(roomId)) {
      clearTimeout(timers.get(roomId));
      timers.delete(roomId);
    }

    const delay = Math.max(0, endTs - Date.now());

    const t = setTimeout(async () => {
      try {
        await handleTimerFinished(roomId);
      } catch (err) {
        console.error("handleTimerFinished error", err);
      }
    }, delay);

    timers.set(roomId, t);
  }

  async function ensureState(roomId, ownerId = null) {
    let s = await RoomStateModel.getRoomState(roomId);
    if (s) return s;

    // merge defaults with meta if present
    const meta = await getRoom(roomId).catch(() => null);
    const defaultSettings = (meta && meta.settings) || {
      workSec: 25 * 60,
      shortBreakSec: 5 * 60,
      longBreakSec: 15 * 60,
      cyclesBeforeLong: 4,
    };

    const state = {
      mode: "idle",
      startTs: null,
      endTs: null,
      durationSec: 0,
      isRunning: false,
      completedPomodoros: 0,
      longBreakInterval: defaultSettings.cyclesBeforeLong || 4,
      autoStartNext: false,
      currentCycle: 0,
      settings: defaultSettings,
      ownerId: ownerId ? String(ownerId) : meta ? meta.owner : null,
      roomId: String(roomId),
    };

    await RoomStateModel.setRoomState(roomId, state);
    return state;
  }

  async function startTimer(
    roomId,
    userId = null,
    mode = "work",
    now = Date.now(),
  ) {
    const state =
      (await RoomStateModel.getRoomState(roomId)) ||
      (await ensureState(roomId, userId));

    if (state.isRunning) return state;

    // decide duration
    const key =
      mode === "work"
        ? "workSec"
        : mode === "long_break"
        ? "longBreakSec"
        : "shortBreakSec";

    const durationSec =
      (state.settings && state.settings[key]) ||
      state.durationSec ||
      25 * 60;

    state.mode = mode === "idle" ? "work" : mode;
    state.isRunning = true;
    state.startTs = now;
    state.endTs = now + durationSec * 1000;
    state.durationSec = durationSec;

    await RoomStateModel.setRoomState(roomId, state);
    await RoomStateModel.publishRoomEvent
      ?.(
        roomId,
        { type: "state_update", state },
      )
      .catch(() => {});
    if (io) io.to(String(roomId)).emit("room:stateUpdated", { roomId, state });

    _scheduleLocalTimeout(roomId, state.endTs);
    return state;
  }

  // userId is kept for API compatibility, even if not used now
  async function pauseTimer(
    roomId,
    _userId = null,
    now = Date.now(),
  ) {
    const state = await RoomStateModel.getRoomState(roomId);
    if (!state || !state.isRunning) return state;

    const remainingMs = Math.max(0, state.endTs - now);
    state.isRunning = false;
    state.remainingMs = remainingMs;
    state.startTs = null;
    state.endTs = null;

    await RoomStateModel.setRoomState(roomId, state);
    await RoomStateModel.publishRoomEvent
      ?.(
        roomId,
        { type: "state_update", state },
      )
      .catch(() => {});
    if (io) io.to(String(roomId)).emit("room:stateUpdated", { roomId, state });

    if (timers.has(roomId)) {
      clearTimeout(timers.get(roomId));
      timers.delete(roomId);
    }

    return state;
  }

  // same here: keep userId param for compatibility
  async function resumeTimer(
    roomId,
    _userId = null,
    now = Date.now(),
  ) {
    const state = await RoomStateModel.getRoomState(roomId);
    if (!state || state.isRunning) return state;

    const remainingMs =
      state.remainingMs ??
      (state.durationSec
        ? state.durationSec * 1000
        : state.settings?.workSec * 1000);

    state.isRunning = true;
    state.startTs = now;
    state.endTs = now + remainingMs;
    state.durationSec = Math.round(remainingMs / 1000);
    delete state.remainingMs;

    await RoomStateModel.setRoomState(roomId, state);
    await RoomStateModel.publishRoomEvent
      ?.(
        roomId,
        { type: "state_update", state },
      )
      .catch(() => {});
    if (io) io.to(String(roomId)).emit("room:stateUpdated", { roomId, state });

    _scheduleLocalTimeout(roomId, state.endTs);
    return state;
  }

  async function stopTimer(roomId) {
    const state = await RoomStateModel.getRoomState(roomId);
    if (!state) return state;

    state.isRunning = false;
    state.startTs = null;
    state.endTs = null;
    state.remainingMs = null;

    await RoomStateModel.setRoomState(roomId, state);
    await RoomStateModel.publishRoomEvent
      ?.(
        roomId,
        { type: "state_update", state },
      )
      .catch(() => {});
    if (io) io.to(String(roomId)).emit("room:stateUpdated", { roomId, state });

    if (timers.has(roomId)) {
      clearTimeout(timers.get(roomId));
      timers.delete(roomId);
    }

    return state;
  }

  async function handleTimerFinished(roomId) {
    const lockKey = `room:${roomId}:lock`;
    const lockVal = `${process.pid}-${Date.now()}`;

    // short lock to avoid double-processing
    const got = await redis.set(lockKey, lockVal, "NX", "PX", 5000);
    if (!got) return;

    try {
      const state = await RoomStateModel.getRoomState(roomId);
      if (!state) return;

      const startTsNum = state.startTs ? Number(state.startTs) : null;
      const endTsNum = state.endTs ? Number(state.endTs) : Date.now();
      const durationSec = startTsNum
        ? Math.round((endTsNum - startTsNum) / 1000)
        : state.durationSec || 0;

      // attempt to persist session if model exists (best-effort)
      try {
        if (SessionModel && SessionModel.create) {
          await SessionModel.create({
            roomId,
            userId: null,
            mode: state.mode,
            startTs: startTsNum ? new Date(startTsNum) : null,
            endTs: new Date(endTsNum),
            durationSec,
          });
        }
      } catch (err) {
        console.error("session save failed:", err);
      }

      // auto-cycle logic
      if (state.mode === "work") {
        state.currentCycle = (state.currentCycle || 0) + 1;
        const cyclesBeforeLong =
          state.settings?.cyclesBeforeLong ??
          state.longBreakInterval ??
          4;

        state.mode =
          state.currentCycle % cyclesBeforeLong === 0
            ? "long_break"
            : "short_break";
      } else {
        state.mode = "work";
      }

      state.isRunning = false;
      state.startTs = null;
      state.endTs = null;
      state.remainingMs = null;

      await RoomStateModel.setRoomState(roomId, state);
      await RoomStateModel.publishRoomEvent
        ?.(
          roomId,
          { type: "cycle_transition", state },
        )
        .catch(() => {});
      if (io) {
        io.to(String(roomId)).emit("room:cycleTransition", { roomId, state });
      }
    } finally {
      await redis.del(lockKey).catch(() => {});
      if (timers.has(roomId)) {
        clearTimeout(timers.get(roomId));
        timers.delete(roomId);
      }
    }
  }

  return {
    ensureState,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    handleTimerFinished,
  };
}
