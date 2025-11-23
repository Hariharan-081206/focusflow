// src/controllers/analytics.controller.js
// uploaded reference: /mnt/data/367de7e7-438f-429e-b469-0d9e95c5a1fe.png

import AnalyticsDaily from "../models/analyticsModel.js";

/**
 * updateDailyAnalytics
 * POST /api/analytics/update
 */
export const updateDailyAnalytics = async (req, res) => {
  try {
    const { userId, date, minutes = 0, hour = null } = req.body;

    if (!userId || !date) {
      return res.status(400).json({ error: "userId and date are required" });
    }

    // normalize date to "YYYY-MM-DD"
    const dateStr = typeof date === "string" ? date : date.toISOString().slice(0, 10);

    // helper to make sure heatmap is 24-length
    const ensureHourArray = (arr) => {
      if (!Array.isArray(arr) || arr.length !== 24) return Array(24).fill(0);
      return arr;
    };

    // Try to find an existing document
    let doc = await AnalyticsDaily.findOne({ userId, date: dateStr }).exec();

    if (!doc) {
      // create
      const heatmap = Array(24).fill(0);
      if (typeof hour === "number" && hour >= 0 && hour < 24) {
        heatmap[hour] = minutes;
      }

      const newDoc = new AnalyticsDaily({
        userId,
        date: dateStr,
        total_minutes: minutes,
        pomodoros: 1,
        heatmap
      });

      doc = await newDoc.save();

      return res.status(201).json({
        message: "Analytics created successfully",
        analytics: doc
      });
    }

    // Update existing doc
    const heatmap = ensureHourArray(doc.heatmap);

    if (typeof hour === "number" && hour >= 0 && hour < 24) {
      heatmap[hour] = (heatmap[hour] || 0) + minutes;
    }

    doc.total_minutes = (doc.total_minutes || 0) + minutes;
    doc.pomodoros = (doc.pomodoros || 0) + 1;
    doc.heatmap = heatmap;

    const updated = await doc.save();

    return res.status(200).json({
      message: "Analytics updated successfully",
      analytics: updated
    });
  } catch (err) {
    console.error("Analytics update error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * getDailyAnalytics
 * GET /api/analytics/:userId/:date
 */
export const getDailyAnalytics = async (req, res) => {
  try {
    const { userId, date } = req.params;

    if (!userId || !date) {
      return res.status(400).json({ error: "userId and date are required in params" });
    }

    const doc = await AnalyticsDaily.findOne({ userId, date }).lean().exec();

    if (!doc) {
      return res.status(404).json({ message: "No analytics found for given user and date" });
    }

    return res.status(200).json({ analytics: doc });
  } catch (err) {
    console.error("Error fetching daily analytics:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * getUserAnalyticsRange
 * GET /api/analytics/:userId?from=YYYY-MM-DD&to=YYYY-MM-DD
 */
export const getUserAnalyticsRange = async (req, res) => {
  try {
    const { userId } = req.params;
    const { from, to } = req.query;

    if (!userId) {
      return res.status(400).json({ error: "userId is required in params" });
    }

    // Build query
    const q = { userId };

    if (from && to) {
      q.date = { $gte: from, $lte: to };
    } else if (from) {
      q.date = { $gte: from };
    } else if (to) {
      q.date = { $lte: to };
    }

    const docs = await AnalyticsDaily.find(q).sort({ date: 1 }).lean().exec();

    return res.status(200).json({ analytics: docs });
  } catch (err) {
    console.error("Error fetching analytics range:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * deleteDailyAnalytics
 * DELETE /api/analytics/:userId/:date
 */
export const deleteDailyAnalytics = async (req, res) => {
  try {
    const { userId, date } = req.params;

    if (!userId || !date) {
      return res.status(400).json({ error: "userId and date are required in params" });
    }

    const result = await AnalyticsDaily.findOneAndDelete({ userId, date }).exec();

    if (!result) {
      return res.status(404).json({ message: "No analytics found to delete" });
    }

    return res.status(200).json({ message: "Deleted analytics", analytics: result });
  } catch (err) {
    console.error("Error deleting analytics:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
