import mongoose from "mongoose";

const AnalyticsDailySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true },
    date: { type: String, required: true, index: true }, // "YYYY-MM-DD"

    total_minutes: { type: Number, default: 0 },
    pomodoros: { type: Number, default: 0 },

    // Heatmap = 24 numbers (minutes for each hour)
    heatmap: {
      type: [Number],
      default: Array.from({ length: 24 }, () => 0),
    }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    collection: "analytics_daily",
  }
);

// Unique per user per date
AnalyticsDailySchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.models.AnalyticsDaily ||
  mongoose.model("AnalyticsDaily", AnalyticsDailySchema);
