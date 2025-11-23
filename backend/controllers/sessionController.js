import mongoose from "mongoose";
import createSessionModel from "../models/sessionModel.js"; 

const Session = createSessionModel(mongoose);

export const addSession = async (req, res) => {
  try {
    const { userId, roomId = null, startTs, endTs, durationSec } = req.body;

    if (!userId || !startTs || !endTs || typeof durationSec !== "number") {
      return res.status(400).json({
        error: "Missing or invalid fields. Required: userId, startTs, endTs, durationSec (number)."
      });
    }

    const doc = await Session.create({
      userId,
      roomId,
      startTs: new Date(startTs),
      endTs: new Date(endTs),
      durationSec
    });

    return res.status(201).json({ message: "Session created", session: doc });
  } catch (err) {
    console.error("addSession error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * fetchUserSessions
 * GET /api/sessions/:userId
 * optional query: ?from=YYYY-MM-DD&to=YYYY-MM-DD&limit=50&skip=0
 */
export const fetchUserSessions = async (req, res) => {
  try {
    const { userId } = req.params;
    const { from, to, limit = 100, skip = 0 } = req.query;

    if (!userId) {
      return res.status(400).json({ error: "userId is required in params" });
    }

    const q = { userId };

    // date filtering using created_at (or you could filter by startTs)
    if (from || to) {
      q.created_at = {};
      if (from) q.created_at.$gte = new Date(from);
      if (to) {
        // include the whole 'to' day
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        q.created_at.$lte = toDate;
      }
    }

    const docs = await Session.find(q)
      .sort({ created_at: -1 })
      .skip(Number(skip))
      .limit(Number(limit))
      .lean()
      .exec();

    return res.status(200).json({ sessions: docs });
  } catch (err) {
    console.error("fetchUserSessions error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * getSessionById
 * GET /api/sessions/id/:id
 */
export const getSessionById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "id required in params" });

    if (!mongoose.isValidObjectId(id) && typeof id !== "number" && isNaN(Number(id))) {
      // allow numeric ids if you use them; otherwise expect ObjectId
      // If your sessions use numeric DB ids, remove mongoose.isValidObjectId check above.
    }

    const doc = await Session.findById(id).lean().exec();
    if (!doc) return res.status(404).json({ message: "Session not found" });

    return res.status(200).json({ session: doc });
  } catch (err) {
    console.error("getSessionById error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * getUserSessionsRange
 * GET /api/sessions/:userId/range?from=YYYY-MM-DD&to=YYYY-MM-DD
 * (wrapper around fetchUserSessions but clearer route)
 */
export const getUserSessionsRange = async (req, res) => {
  try {
    const { userId } = req.params;
    const { from, to } = req.query;

    if (!userId) return res.status(400).json({ error: "userId required" });
    if (!from && !to) return res.status(400).json({ error: "from or to query param required" });

    const q = { userId };
    q.startTs = {};
    if (from) q.startTs.$gte = new Date(from);
    if (to) {
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      q.startTs.$lte = toDate;
    }

    const docs = await Session.find(q).sort({ startTs: 1 }).lean().exec();
    return res.status(200).json({ sessions: docs });
  } catch (err) {
    console.error("getUserSessionsRange error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * deleteSession
 * DELETE /api/sessions/:id
 */
export const deleteSession = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "id required in params" });

    const removed = await Session.findByIdAndDelete(id).exec();
    if (!removed) return res.status(404).json({ message: "Session not found" });

    return res.status(200).json({ message: "Session deleted", session: removed });
  } catch (err) {
    console.error("deleteSession error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * getUserStats
 * GET /api/sessions/:userId/stats?from=YYYY-MM-DD&to=YYYY-MM-DD
 * returns total duration (seconds) and session count in range
 */
export const getUserStats = async (req, res) => {
  try {
    const { userId } = req.params;
    const { from, to } = req.query;

    if (!userId) return res.status(400).json({ error: "userId required" });

    const match = { userId };

    if (from || to) {
      match.startTs = {};
      if (from) match.startTs.$gte = new Date(from);
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999);
        match.startTs.$lte = toDate;
      }
    }

    const agg = await Session.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$userId",
          totalDurationSec: { $sum: "$durationSec" },
          sessionCount: { $sum: 1 },
          avgDurationSec: { $avg: "$durationSec" }
        }
      }
    ]).exec();

    const stats = agg[0] || { totalDurationSec: 0, sessionCount: 0, avgDurationSec: 0 };

    return res.status(200).json({ stats });
  } catch (err) {
    console.error("getUserStats error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
