// // src/models/room.redis.js
// import redis from "../config/redis.js";

// const META_KEY = (roomId) => `room:${roomId}:meta`;
// const ROOM_LIST_KEY = "rooms:list";

// function safeParse(s, fallback = {}) {
//   try { return s ? JSON.parse(s) : fallback; } catch (e) { return fallback; }
// }

// /**
//  * createRoom({ roomId, name, owner, settings })
//  */
// export async function createRoom({ roomId, name = "Untitled Room", owner = "", settings = {} }) {
//   if (!roomId) throw new Error("roomId is required");
//   const key = META_KEY(roomId);
//   const now = Date.now();

//   const payload = {
//     id: String(roomId),
//     name,
//     owner: String(owner || ""),
//     settings: JSON.stringify(settings || {}),
//     createdAt: String(now),
//     updatedAt: String(now)
//   };

//   // HMSET via hset with object
//   await redis.hset(key, payload);
//   await redis.sadd(ROOM_LIST_KEY, String(roomId));
//   return { ...payload, settings };
// }

// export async function getRoom(roomId) {
//   const key = META_KEY(roomId);
//   const data = await redis.hgetall(key);
//   if (!data || Object.keys(data).length === 0) return null;
//   return {
//     id: data.id,
//     name: data.name,
//     owner: data.owner || null,
//     settings: safeParse(data.settings, {}),
//     createdAt: Number(data.createdAt || 0),
//     updatedAt: Number(data.updatedAt || 0)
//   };
// }

// export async function updateRoom(roomId, { name, owner, settings } = {}) {
//   const key = META_KEY(roomId);
//   const exists = await redis.exists(key);
//   if (!exists) throw new Error("room not found");
//   const now = Date.now();
//   const payload = { updatedAt: String(now) };
//   if (name !== undefined) payload.name = name;
//   if (owner !== undefined) payload.owner = String(owner || "");
//   if (settings !== undefined) payload.settings = JSON.stringify(settings || {});
//   await redis.hset(key, payload);
//   return getRoom(roomId);
// }

// export async function deleteRoom(roomId) {
//   const key = META_KEY(roomId);
//   await redis.del(key);
//   await redis.srem(ROOM_LIST_KEY, String(roomId));
//   // optional cleanup of runtime keys
//   await redis.del(`room:${roomId}:state`);
//   await redis.del(`leaderboard:${roomId}`);
//   await redis.del(`chat:${roomId}`);
//   return true;
// }

// export async function listRooms() {
//   const ids = await redis.smembers(ROOM_LIST_KEY);
//   const out = [];
//   for (const id of ids) {
//     const room = await getRoom(id);
//     if (room) out.push(room);
//   }
//   return out;
// }

// src/models/room.redis.js
import redis from "../config/redis.js";

const META_KEY = (roomId) => `room:${roomId}:meta`;
const ROOM_LIST_KEY = "rooms:list";

function safeParse(s, fallback = {}) {
  try {
    return s ? JSON.parse(s) : fallback;
  } catch {
    // ignore JSON parse errors and return fallback
    return fallback;
  }
}

/**
 * createRoom({ roomId, name, owner, settings })
 */
export async function createRoom({
  roomId,
  name = "Untitled Room",
  owner = "",
  settings = {},
}) {
  if (!roomId) throw new Error("roomId is required");

  const key = META_KEY(roomId);
  const now = Date.now();

  const payload = {
    id: String(roomId),
    name,
    owner: String(owner || ""),
    settings: JSON.stringify(settings || {}),
    createdAt: String(now),
    updatedAt: String(now),
  };

  // HMSET via hset with object
  await redis.hset(key, payload);
  await redis.sadd(ROOM_LIST_KEY, String(roomId));

  return { ...payload, settings };
}

export async function getRoom(roomId) {
  const key = META_KEY(roomId);
  const data = await redis.hgetall(key);
  if (!data || Object.keys(data).length === 0) return null;

  return {
    id: data.id,
    name: data.name,
    owner: data.owner || null,
    settings: safeParse(data.settings, {}),
    createdAt: Number(data.createdAt || 0),
    updatedAt: Number(data.updatedAt || 0),
  };
}

export async function updateRoom(roomId, { name, owner, settings } = {}) {
  const key = META_KEY(roomId);
  const exists = await redis.exists(key);
  if (!exists) throw new Error("room not found");

  const now = Date.now();
  const payload = { updatedAt: String(now) };

  if (name !== undefined) payload.name = name;
  if (owner !== undefined) payload.owner = String(owner || "");
  if (settings !== undefined) {
    payload.settings = JSON.stringify(settings || {});
  }

  await redis.hset(key, payload);
  return getRoom(roomId);
}

export async function deleteRoom(roomId) {
  const key = META_KEY(roomId);

  await redis.del(key);
  await redis.srem(ROOM_LIST_KEY, String(roomId));

  // optional cleanup of runtime keys
  await redis.del(`room:${roomId}:state`);
  await redis.del(`leaderboard:${roomId}`);
  await redis.del(`chat:${roomId}`);

  return true;
}

export async function listRooms() {
  const ids = await redis.smembers(ROOM_LIST_KEY);
  const out = [];

  for (const id of ids) {
    const room = await getRoom(id);
    if (room) out.push(room);
  }

  return out;
}
