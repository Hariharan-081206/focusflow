
import AnalyticsDaily from "../models/analyticsModel.js";

export async function upsertDailyAggregate({ userId, date, minutes = 0, hour = null }) {
  const dateStr = typeof date === "string" ? date : date.toISOString().slice(0,10);

  const doc = await AnalyticsDaily.findOne({ userId, date: dateStr }).exec();
  if (!doc) {
    const heat = Array.from({ length: 24 }, () => 0);
    if (typeof hour === "number") heat[hour] = minutes;
    return AnalyticsDaily.create({ userId, date: dateStr, total_minutes: minutes, pomodoros: 1, heatmap: heat });
  }
  // Otherwise update
  const heatmap = Array.isArray(doc.heatmap) && doc.heatmap.length === 24 ? doc.heatmap : Array.from({ length: 24 }, () => 0);
  if (typeof hour === "number") heatmap[hour] = (heatmap[hour] || 0) + minutes;
  doc.total_minutes += minutes;
  doc.pomodoros += 1;
  doc.heatmap = heatmap;
  return doc.save();
}
