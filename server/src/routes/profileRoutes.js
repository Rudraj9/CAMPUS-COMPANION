import express from "express";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { uploadSingleImage } from "../middleware/uploadMiddleware.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";

const router = express.Router();

/**
 * GET /api/profile/me
 * Current logged-in user ka profile data
 */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json(user);
  } catch (err) {
    console.error("GET PROFILE ERROR:", err);
    return res.status(500).json({ message: "Failed to load profile" });
  }
});

/**
 * PUT /api/profile/me
 * Update current user's profile
 */
router.put("/me", authMiddleware, async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "year",
      "branch",
      "department",
      "program",
      "registrationNumber",
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.userId, updates, {
      new: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json(user);
  } catch (err) {
    console.error("UPDATE PROFILE ERROR:", err);
    return res.status(500).json({ message: "Failed to update profile" });
  }
});

/**
 * POST /api/profile/upload-profile-pic
 * Profile picture upload route
 */
router.post(
  "/upload-profile-pic",
  authMiddleware,
  (req, res, next) => {
    // multer middleware
    uploadSingleImage(req, res, (err) => {
      if (err) {
        console.error("MULTER ERROR:", err.message);
        return res.status(400).json({ message: err.message });
      }
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      // extra safety check for size
      if (req.file.size > 1 * 1024 * 1024) {
        return res
          .status(400)
          .json({ message: "File must be less than 1MB" });
      }

      // Upload to Cloudinary
      const result = await uploadToCloudinary(req.file.buffer, "profilePics");

      const user = await User.findByIdAndUpdate(
        req.userId,
        { profilePic: result.secure_url },
        { new: true }
      ).select("-password");

      return res.json({
        message: "Profile picture updated",
        profilePic: user.profilePic,
      });
    } catch (err) {
      console.error("PROFILE PIC UPLOAD ERROR:", err);
      return res
        .status(500)
        .json({ message: "Failed to upload profile picture" });
    }
  }
);

export default router;
