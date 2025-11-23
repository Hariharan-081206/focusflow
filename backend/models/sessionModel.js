
import mongoose from 'mongoose';

const SessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.Mixed, required: true, index: true }, 
    roomId: { type: mongoose.Schema.Types.Mixed, default: null }, 
    startTs: { type: Date, required: true },
    endTs: { type: Date, required: true },
    durationSec: { type: Number, required: true, min: 0 },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
    collection: 'sessions',
  }
);
SessionSchema.methods.computeDuration = function computeDuration() {
  if (!this.startTs || !this.endTs) return null;
  return Math.max(0, Math.floor((this.endTs - this.startTs) / 1000));
};
SessionSchema.index({ userId: 1, created_at: -1 });

export default function createSessionModel(db = mongoose) {
  return db.models?.Session || db.model('Session', SessionSchema);
}
