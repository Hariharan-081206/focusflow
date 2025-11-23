// src/models/user.model.js
import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, index: true, unique: true },
  passwordHash: { type: String }, // may be null for oauth-only users

  // --- new fields for OAuth / Google login ---
  provider: { type: String, default: "local" },      // "local" | "google"
  providerId: { type: String, default: null },       // google sub / id
  avatarUrl: { type: String, default: "" },
  emailVerified: { type: Boolean, default: false },
  providerData: { type: Object, default: {} },       // raw provider profile
  // -----------------------------------------------

  created_at: { type: Date, default: Date.now }
}, {
  collection: "users"
});

export default mongoose.models.User || mongoose.model("User", UserSchema);
