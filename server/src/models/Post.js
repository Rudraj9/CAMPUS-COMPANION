import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    content: {
      type: String,
      required: true,
    },
    tags: [String],
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      default: null
    },
    isAnonymous: {
      type: Boolean,
      default: false
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
    createdAt: {
      type: Date,
      default: Date.now
    }
  }
);

// Add text index for search
postSchema.index({ content: "text", tags: "text" });

export default mongoose.model("Post", postSchema);
