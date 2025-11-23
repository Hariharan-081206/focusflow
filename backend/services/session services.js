// // src/services/session.service.js
// import Session from "../models/sessionModel.js";
// import AnalyticsDaily from "../models/analyticsModel.js";

// export async function createSession(payload) {
//   const doc = await Session.create(payload);
//   try {
//     const date = payload.startTs instanceof Date ? payload.startTs : new Date(payload.startTs);
//     const hour = date.getHours();
//     await AnalyticsDaily.updateOne(
//       { userId: payload.userId, date: date.toISOString().slice(0,10) },
//       {
//         $inc: { total_minutes: Math.round(payload.durationSec / 60), pomodoros: 1 },
//         $setOnInsert: { heatmap: Array.from({ length: 24 }, () => 0) }
//       },
//       { upsert: true }
//     );
//   } catch (e) {
//     console.error("analytics update failed:", e.message);
//   }
//   return doc;
// }

// export async function getSessionsForUser(userId, { from, to, limit = 100, skip = 0 } = {}) {
//   const q = { userId };
//   if (from || to) {
//     q.startTs = {};
//     if (from) q.startTs.$gte = new Date(from);
//     if (to) {
//       const dt = new Date(to);
//       dt.setHours(23,59,59,999);
//       q.startTs.$lte = dt;
//     }
//   }
//   return Session.find(q).sort({ startTs: -1 }).skip(skip).limit(limit).lean().exec();
// }

// src/services/session.service.js
import Session from "../models/sessionModel.js";
import AnalyticsDaily from "../models/analyticsModel.js";

export async function createSession(payload) {
  const doc = await Session.create(payload);

  try {
    const date =
      payload.startTs instanceof Date
        ? payload.startTs
        : new Date(payload.startTs);

    await AnalyticsDaily.updateOne(
      {
        userId: payload.userId,
        date: date.toISOString().slice(0, 10),
      },
      {
        $inc: {
          total_minutes: Math.round((payload.durationSec || 0) / 60),
          pomodoros: 1,
        },
        $setOnInsert: { heatmap: Array.from({ length: 24 }, () => 0) },
      },
      { upsert: true },
    );
  } catch (err) {
    console.error("analytics update failed:", err?.message || err);
  }

  return doc;
}

export async function getSessionsForUser(
  userId,
  { from, to, limit = 100, skip = 0 } = {},
) {
  const q = { userId };

  if (from || to) {
    q.startTs = {};
    if (from) q.startTs.$gte = new Date(from);
    if (to) {
      const dt = new Date(to);
      dt.setHours(23, 59, 59, 999);
      q.startTs.$lte = dt;
    }
  }

  return Session.find(q)
    .sort({ startTs: -1 })
    .skip(skip)
    .limit(limit)
    .lean()
    .exec();
}
