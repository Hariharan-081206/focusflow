// export default function createRoomStateModel(redis) {
//   if (!redis) throw new Error("redis client required");

//   const STATE_TTL_SECONDS = 60 * 60 * 24; // 1 day
//   const STATE_KEY = (roomId) => `room:${roomId}:state`;
//   const LEADERBOARD_KEY = (roomId) => `leaderboard:${roomId}`;
//   const PRESENCE_KEY = (userId) => `presence:${userId}`;
//   const CHAT_KEY = (roomId) => `chat:${roomId}`;
//   const EVENTS_CHANNEL = (roomId) => `room:${roomId}:events`;
//   const CLIENTS_KEY = (roomId) => `room:${roomId}:clients`;
//   const EVENTS_PATTERN = "room:*:events";

//   function safeParse(s, fallback = null) {
//     try { return s ? JSON.parse(s) : fallback; } catch (e) { return fallback; }
//   }

//   async function setRoomState(roomId, state = {}) {
//     const key = STATE_KEY(roomId);
//     const payload = {
//       mode: state.mode || "work",
//       startTs: state.startTs ? String(state.startTs) : "",
//       endTs: state.endTs ? String(state.endTs) : "",
//       durationSec: String(state.durationSec || 0),
//       isRunning: state.isRunning ? "1" : "0",
//       completedPomodoros: String(state.completedPomodoros || 0),
//       longBreakInterval: String(state.longBreakInterval || 4),
//       autoStartNext: state.autoStartNext ? "1" : "0"
//     };
//     await redis.hset(key, payload);
//     await redis.expire(key, STATE_TTL_SECONDS);
//     return true;
//   }

//   async function getRoomState(roomId) {
//     const key = STATE_KEY(roomId);
//     const res = await redis.hgetall(key);
//     if (!res || Object.keys(res).length === 0) return null;
//     return {
//       mode: res.mode,
//       startTs: res.startTs ? Number(res.startTs) : null,
//       endTs: res.endTs ? Number(res.endTs) : null,
//       durationSec: res.durationSec ? Number(res.durationSec) : 0,
//       isRunning: res.isRunning === "1",
//       completedPomodoros: parseInt(res.completedPomodoros || "0", 10),
//       longBreakInterval: parseInt(res.longBreakInterval || "4", 10),
//       autoStartNext: res.autoStartNext === "1"
//     };
//   }

//   async function clearRoomState(roomId) {
//     await redis.del(STATE_KEY(roomId));
//     return true;
//   }

//   /* Leaderboard uses sorted set: score = minutes (number) */
//   async function incrLeaderboard(roomId, userId, minutes = 0) {
//     if (!userId) throw new Error("userId required");
//     await redis.zincrby(LEADERBOARD_KEY(roomId), Number(minutes || 0), String(userId));
//     return true;
//   }

//   async function getTopLeaderboard(roomId, topN = 10) {
//     // zrevrange with scores
//     const members = await redis.zrevrange(LEADERBOARD_KEY(roomId), 0, topN - 1, "WITHSCORES");
//     const out = [];
//     for (let i = 0; i < members.length; i += 2) {
//       out.push({ userId: members[i], score: Number(members[i + 1]) });
//     }
//     return out;
//   }

//   /* Presence: simple TTL key per user */
//   async function markPresence(userId, ttlSeconds = 60) {
//     await redis.setex(PRESENCE_KEY(userId), Math.max(5, Number(ttlSeconds)), "1");
//     return true;
//   }

//   async function isPresent(userId) {
//     const v = await redis.get(PRESENCE_KEY(userId));
//     return !!v;
//   }

//   /* Chat recents: LPUSH + LTRIM */
//   async function pushChatMessage(roomId, messageObj, maxLen = 200) {
//     const key = CHAT_KEY(roomId);
//     const payload = typeof messageObj === "string" ? messageObj : JSON.stringify(messageObj);
//     await redis.lpush(key, payload);
//     await redis.ltrim(key, 0, Math.max(0, Number(maxLen) - 1));
//     return true;
//   }

//   async function getRecentChat(roomId, limit = 100) {
//     const key = CHAT_KEY(roomId);
//     const rows = await redis.lrange(key, 0, Math.max(0, Number(limit) - 1));
//     return rows.map(r => {
//       try { return JSON.parse(r); } catch (_) { return r; }
//     });
//   }

//   /* Client presence set used by sockets */
//   async function addClient(roomId, socketId) {
//     try { await redis.sadd(CLIENTS_KEY(roomId), String(socketId)); } catch (e) { /* noop */ }
//   }

//   async function removeClient(roomId, socketId) {
//     try { await redis.srem(CLIENTS_KEY(roomId), String(socketId)); } catch (e) { /* noop */ }
//   }

//   async function listClients(roomId) {
//     try { return await redis.smembers(CLIENTS_KEY(roomId)); } catch (e) { return []; }
//   }

//   /* Pub/Sub helpers */
//   async function publishRoomEvent(roomId, eventObj) {
//     try {
//       await redis.publish(EVENTS_CHANNEL(roomId), JSON.stringify({ roomId, ...eventObj }));
//     } catch (e) {
//       console.error("publishRoomEvent error:", e);
//     }
//   }

//   // expose a duplicate redis client for subscription (consumer can psubscribe)
//   const subscriber = redis.duplicate();

//   return {
//     setRoomState,
//     getRoomState,
//     clearRoomState,
//     incrLeaderboard,
//     getTopLeaderboard,
//     markPresence,
//     isPresent,
//     pushChatMessage,
//     getRecentChat,
//     addClient,
//     removeClient,
//     listClients,
//     publishRoomEvent,
//     // expose subscriber and pattern so socket layer can psubscribe
//     subscribeClient: subscriber,
//     EVENTS_PATTERN
//   };
// }


// src/models/roomstate.js
export default function createRoomStateModel(redis) {
  if (!redis) throw new Error("redis client required");

  const STATE_TTL_SECONDS = 60 * 60 * 24; // 1 day
  const STATE_KEY = (roomId) => `room:${roomId}:state`;
  const LEADERBOARD_KEY = (roomId) => `leaderboard:${roomId}`;
  const PRESENCE_KEY = (userId) => `presence:${userId}`;
  const CHAT_KEY = (roomId) => `chat:${roomId}`;
  const EVENTS_CHANNEL = (roomId) => `room:${roomId}:events`;
  const CLIENTS_KEY = (roomId) => `room:${roomId}:clients`;
  const EVENTS_PATTERN = "room:*:events";

  async function setRoomState(roomId, state = {}) {
    const key = STATE_KEY(roomId);
    const payload = {
      mode: state.mode || "work",
      startTs: state.startTs ? String(state.startTs) : "",
      endTs: state.endTs ? String(state.endTs) : "",
      durationSec: String(state.durationSec || 0),
      isRunning: state.isRunning ? "1" : "0",
      completedPomodoros: String(state.completedPomodoros || 0),
      longBreakInterval: String(state.longBreakInterval || 4),
      autoStartNext: state.autoStartNext ? "1" : "0",
    };

    await redis.hset(key, payload);
    await redis.expire(key, STATE_TTL_SECONDS);
    return true;
  }

  async function getRoomState(roomId) {
    const key = STATE_KEY(roomId);
    const res = await redis.hgetall(key);
    if (!res || Object.keys(res).length === 0) return null;

    return {
      mode: res.mode,
      startTs: res.startTs ? Number(res.startTs) : null,
      endTs: res.endTs ? Number(res.endTs) : null,
      durationSec: res.durationSec ? Number(res.durationSec) : 0,
      isRunning: res.isRunning === "1",
      completedPomodoros: parseInt(res.completedPomodoros || "0", 10),
      longBreakInterval: parseInt(res.longBreakInterval || "4", 10),
      autoStartNext: res.autoStartNext === "1",
    };
  }

  async function clearRoomState(roomId) {
    await redis.del(STATE_KEY(roomId));
    return true;
  }

  /* Leaderboard uses sorted set: score = minutes (number) */
  async function incrLeaderboard(roomId, userId, minutes = 0) {
    if (!userId) throw new Error("userId required");

    await redis.zincrby(
      LEADERBOARD_KEY(roomId),
      Number(minutes || 0),
      String(userId),
    );

    return true;
  }

  async function getTopLeaderboard(roomId, topN = 10) {
    // zrevrange with scores
    const members = await redis.zrevrange(
      LEADERBOARD_KEY(roomId),
      0,
      topN - 1,
      "WITHSCORES",
    );

    const out = [];
    for (let i = 0; i < members.length; i += 2) {
      out.push({ userId: members[i], score: Number(members[i + 1]) });
    }

    return out;
  }

  /* Presence: simple TTL key per user */
  async function markPresence(userId, ttlSeconds = 60) {
    await redis.setex(
      PRESENCE_KEY(userId),
      Math.max(5, Number(ttlSeconds)),
      "1",
    );
    return true;
  }

  async function isPresent(userId) {
    const v = await redis.get(PRESENCE_KEY(userId));
    return !!v;
  }

  /* Chat recents: LPUSH + LTRIM */
  async function pushChatMessage(roomId, messageObj, maxLen = 200) {
    const key = CHAT_KEY(roomId);
    const payload =
      typeof messageObj === "string"
        ? messageObj
        : JSON.stringify(messageObj);

    await redis.lpush(key, payload);
    await redis.ltrim(key, 0, Math.max(0, Number(maxLen) - 1));

    return true;
  }

  async function getRecentChat(roomId, limit = 100) {
    const key = CHAT_KEY(roomId);
    const rows = await redis.lrange(
      key,
      0,
      Math.max(0, Number(limit) - 1),
    );

    return rows.map((r) => {
      try {
        return JSON.parse(r);
      } catch {
        // if not valid JSON, return raw string
        return r;
      }
    });
  }

  /* Client presence set used by sockets */
  async function addClient(roomId, socketId) {
    try {
      await redis.sadd(CLIENTS_KEY(roomId), String(socketId));
    } catch {
      // noop
    }
  }

  async function removeClient(roomId, socketId) {
    try {
      await redis.srem(CLIENTS_KEY(roomId), String(socketId));
    } catch {
      // noop
    }
  }

  async function listClients(roomId) {
    try {
      return await redis.smembers(CLIENTS_KEY(roomId));
    } catch {
      return [];
    }
  }

  /* Pub/Sub helpers */
  async function publishRoomEvent(roomId, eventObj) {
    try {
      await redis.publish(
        EVENTS_CHANNEL(roomId),
        JSON.stringify({ roomId, ...eventObj }),
      );
    } catch (err) {
      console.error("publishRoomEvent error:", err);
    }
  }

  // expose a duplicate redis client for subscription (consumer can psubscribe)
  const subscriber = redis.duplicate();

  return {
    setRoomState,
    getRoomState,
    clearRoomState,
    incrLeaderboard,
    getTopLeaderboard,
    markPresence,
    isPresent,
    pushChatMessage,
    getRecentChat,
    addClient,
    removeClient,
    listClients,
    publishRoomEvent,
    // expose subscriber and pattern so socket layer can psubscribe
    subscribeClient: subscriber,
    EVENTS_PATTERN,
  };
}
