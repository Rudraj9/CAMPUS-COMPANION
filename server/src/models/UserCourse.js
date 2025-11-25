import mongoose from "mongoose";

const userCourseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    isStruggling: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// optional: avoid duplicate (user + course)
userCourseSchema.index({ user: 1, course: 1 }, { unique: true });

const UserCourse = mongoose.model("UserCourse", userCourseSchema);

export default UserCourse;
