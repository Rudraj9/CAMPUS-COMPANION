import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },

    // Optional academic fields
    year: {
      type: Number,
    },
    branch: {
      type: String,
      default: "",
    },

    // OPTIONAL profile fields – NOT required for registration
    registrationNumber: {
      type: String,
      default: "",
    },
    program: {
      type: String,
      default: "",
    },
    department: {
      type: String,
      default: "",
    },
    profilePic: {
      type: String,
      default: "",
    },
    collegeIdCard: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
