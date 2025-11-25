import express from "express";
import Course from "../models/Course.js";
import UserCourse from "../models/UserCourse.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/courses - List all courses
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find().sort({ name: 1 });
    return res.json(courses);
  } catch (err) {
    console.error("GET COURSES ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch courses" });
  }
});

// POST /api/courses - Create new course
router.post("/", async (req, res) => {
  try {
    const { name, code, description } = req.body;

    if (!name || !code) {
      return res
        .status(400)
        .json({ message: "Course name and code are required" });
    }

    const existing = await Course.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(409).json({ message: "Course code already exists" });
    }

    const course = await Course.create({
      name: name.trim(),
      code: code.toUpperCase().trim(),
      description: description ? description.trim() : "",
    });

    return res.status(201).json(course);
  } catch (err) {
    console.error("CREATE COURSE ERROR:", err);
    return res.status(500).json({ message: "Failed to create course" });
  }
});

// GET /api/courses/user - Get user's enrolled courses
router.get("/user", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    const userCourses = await UserCourse.find({ user: userId })
      .populate("course", "name code description")
      .sort({ createdAt: -1 });

    return res.json(userCourses);
  } catch (err) {
    console.error("GET USER COURSES ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch user courses" });
  }
});

// POST /api/courses/user - Upsert user course enrollment/struggling status
router.post("/user", authMiddleware, async (req, res) => {
  try {
    const { courseId, isStruggling } = req.body;
    const userId = req.userId;

    if (!courseId) {
      return res.status(400).json({ message: "courseId is required" });
    }

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Upsert UserCourse
    const userCourse = await UserCourse.findOneAndUpdate(
      { user: userId, course: courseId },
      { isStruggling: isStruggling !== undefined ? !!isStruggling : false },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).populate("course", "name code description");

    return res.json(userCourse);
  } catch (err) {
    console.error("UPDATE USER COURSE ERROR:", err);
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "UserCourse entry already exists" });
    }
    return res.status(500).json({ message: "Failed to update user course" });
  }
});

export default router;
