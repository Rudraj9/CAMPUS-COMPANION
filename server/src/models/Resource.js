import mongoose from "mongoose";

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      maxlength: 300,
      trim: true,
      default: "",
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["video", "article", "pdf", "tool", "contact", "community"],
      default: "article",
    },
    category: {
      type: String,
      required: true,
      enum: ["mental_health", "academics", "career", "campus_life", "emergency"],
      default: "academics",
    },
    tags: {
      type: [String],
      default: [],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Indexes for efficient querying
resourceSchema.index({ tags: 1 });
resourceSchema.index({ category: 1 });
resourceSchema.index({ course: 1 });
resourceSchema.index({ isFeatured: 1 });
resourceSchema.index({ title: "text", description: "text" }); // Text search index

const Resource = mongoose.model("Resource", resourceSchema);

export default Resource;
