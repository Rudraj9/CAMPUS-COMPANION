import mongoose from "mongoose";

const moodSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    moodType: { type: String, required: true },
    note: { type: String },
    createdAt: { type: Date, default: Date.now }
  }
);

export default mongoose.model("Mood", moodSchema);
