import express from "express";
import SupportRequest from "../models/SupportRequest.js";
import UserCourse from "../models/UserCourse.js";
import Resource from "../models/Resource.js";
import Mood from "../models/Mood.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * POST /api/support/request
 * Create a new support request
 */
router.post("/request", async (req, res) => {
  try {
    const { category, courseId, urgency, message, isAnonymous } = req.body;
    const userId = req.userId;

    // Validation
    if (!category || !message) {
      return res.status(400).json({
        message: "Category and message are required",
      });
    }

    if (!["mental_health", "academics", "career", "social", "other"].includes(category)) {
      return res.status(400).json({
        message: "Invalid category",
      });
    }

    if (urgency && !["low", "medium", "high"].includes(urgency)) {
      return res.status(400).json({
        message: "Invalid urgency level",
      });
    }

    // Create support request
    const supportRequest = await SupportRequest.create({
      user: userId,
      category,
      course: courseId || null,
      urgency: urgency || "low",
      message: message.trim(),
      isAnonymous: isAnonymous || false,
      status: "open",
    });

    // Populate course if exists
    await supportRequest.populate("course", "name code");

    return res.status(201).json(supportRequest);
  } catch (err) {
    console.error("CREATE SUPPORT REQUEST ERROR:", err);
    return res.status(500).json({ message: "Failed to create support request" });
  }
});

/**
 * GET /api/support/my-requests
 * Get all support requests of the current user
 */
router.get("/my-requests", async (req, res) => {
  try {
    const userId = req.userId;

    const requests = await SupportRequest.find({ user: userId })
      .populate("course", "name code")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ requests });
  } catch (err) {
    console.error("GET MY REQUESTS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch support requests" });
  }
});

/**
 * GET /api/support/suggestions
 * Get smart suggestions based on user's activity
 */
router.get("/suggestions", async (req, res) => {
  try {
    const userId = req.userId;

    // Get struggling courses
    const strugglingCourses = await UserCourse.find({
      user: userId,
      isStruggling: true,
    })
      .populate("course", "name code")
      .lean();

    // Get recent mood entries (optional - check if user has low moods)
    const recentMoods = await Mood.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const suggestedResources = [];
    let message = "";

    // If user has struggling courses, suggest resources for those courses
    if (strugglingCourses.length > 0) {
      const courseIds = strugglingCourses.map((uc) => uc.course._id);
      const courseNames = strugglingCourses.map((uc) => uc.course.name).join(", ");

      // Find resources tagged with course-related tags or linked to these courses
      const courseResources = await Resource.find({
        $or: [
          { course: { $in: courseIds } },
          {
            tags: {
              $in: [
                "dsa",
                "dbms",
                "os",
                "cn",
                "networking",
                "core",
                "coding",
                "placements",
              ],
            },
            category: "academics",
          },
        ],
      })
        .limit(5)
        .lean();

      suggestedResources.push(...courseResources);

      message = `We noticed you marked ${courseNames} as struggling. Here are some resources that might help.`;
    }

    // Check for low mood patterns (if mood data exists)
    if (recentMoods.length > 0) {
      const lowMoodTypes = ["sad", "anxious", "stressed", "overwhelmed", "lonely"];
      const hasLowMoods = recentMoods.some((mood) =>
        lowMoodTypes.some((type) =>
          mood.moodType?.toLowerCase().includes(type)
        )
      );

      if (hasLowMoods && suggestedResources.length < 5) {
        // Add mental health resources
        const mentalHealthResources = await Resource.find({
          category: "mental_health",
          _id: { $nin: suggestedResources.map((r) => r._id) },
        })
          .limit(3)
          .lean();

        suggestedResources.push(...mentalHealthResources);

        if (!message) {
          message = "We noticed you might be going through a tough time. Here are some resources that might help.";
        }
      }
    }

    // If no specific suggestions, provide generic helpful resources
    if (suggestedResources.length === 0) {
      const genericResources = await Resource.find({
        $or: [
          { category: "mental_health", isFeatured: true },
          { category: "academics", isFeatured: true },
        ],
      })
        .limit(5)
        .lean();

      suggestedResources.push(...genericResources);
      message = "Here are some helpful resources you might find useful.";
    }

    // Remove duplicates and limit to 5
    const uniqueResources = Array.from(
      new Map(
        suggestedResources.map((r) => [r._id.toString(), r])
      ).values()
    ).slice(0, 5);

    return res.json({
      strugglingCourses: strugglingCourses.map((uc) => ({
        course: uc.course,
        isStruggling: uc.isStruggling,
      })),
      suggestedResources: uniqueResources,
      message: message || "Here are some resources that might help you.",
    });
  } catch (err) {
    console.error("GET SUGGESTIONS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch suggestions" });
  }
});

/**
 * GET /api/support/admin/requests
 * Get all support requests (for future mentor/admin dashboard)
 */
router.get("/admin/requests", async (req, res) => {
  try {
    const { status, category, urgency } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (category) {
      filter.category = category;
    }

    if (urgency) {
      filter.urgency = urgency;
    }

    const requests = await SupportRequest.find(filter)
      .populate("user", "name email")
      .populate("course", "name code")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    // If isAnonymous is true, don't show user name
    const sanitizedRequests = requests.map((req) => {
      if (req.isAnonymous) {
        req.user = { name: "Anonymous", email: "hidden" };
      }
      return req;
    });

    return res.json({ requests: sanitizedRequests });
  } catch (err) {
    console.error("GET ADMIN REQUESTS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch admin requests" });
  }
});

export default router;

