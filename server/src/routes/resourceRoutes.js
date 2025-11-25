import express from "express";
import Resource from "../models/Resource.js";
import UserCourse from "../models/UserCourse.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * GET /api/resources
 * Get all resources with optional filtering
 * Query params: category, tag, courseId, search
 */
router.get("/", async (req, res) => {
  try {
    const { category, tag, courseId, search } = req.query;

    // Build filter object
    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (tag) {
      filter.tags = { $in: [tag] };
    }

    if (courseId) {
      filter.course = courseId;
    }

    // Text search in title and description
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    const resources = await Resource.find(filter)
      .populate("course", "name code")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ resources });
  } catch (err) {
    console.error("GET RESOURCES ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch resources" });
  }
});

/**
 * GET /api/resources/recommended
 * Get personalized recommended resources for the authenticated user
 */
router.get("/recommended", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const recommendedResources = [];

    // 1. Get featured mental health resources
    const mentalHealthResources = await Resource.find({
      category: "mental_health",
      isFeatured: true,
    })
      .limit(3)
      .lean();

    recommendedResources.push(...mentalHealthResources);

    // 2. Get resources for courses where user is struggling
    const strugglingCourses = await UserCourse.find({
      user: userId,
      isStruggling: true,
    })
      .select("course")
      .lean();

    if (strugglingCourses.length > 0) {
      const courseIds = strugglingCourses.map((uc) => uc.course);

      const courseResources = await Resource.find({
        course: { $in: courseIds },
        isFeatured: true,
      })
        .populate("course", "name code")
        .limit(5)
        .lean();

      recommendedResources.push(...courseResources);
    }

    // 3. Fallback: If we don't have enough, add more featured resources
    if (recommendedResources.length < 6) {
      const additionalFeatured = await Resource.find({
        isFeatured: true,
        _id: { $nin: recommendedResources.map((r) => r._id) },
      })
        .limit(8 - recommendedResources.length)
        .populate("course", "name code")
        .lean();

      recommendedResources.push(...additionalFeatured);
    }

    // Remove duplicates and limit to 8
    const uniqueResources = Array.from(
      new Map(
        recommendedResources.map((r) => [r._id.toString(), r])
      ).values()
    ).slice(0, 8);

    return res.json({ resources: uniqueResources });
  } catch (err) {
    console.error("GET RECOMMENDED RESOURCES ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch recommended resources" });
  }
});

/**
 * POST /api/resources/seed
 * Seed sample resources (dev only - no auth for now)
 */
router.post("/seed", async (req, res) => {
  try {
    const sampleResources = [
      // Mental Health & Wellbeing
      {
        title: "Exam Stress Management Guide",
        description: "Comprehensive guide to managing stress during exams with practical tips and techniques.",
        url: "https://www.healthline.com/health/exam-stress",
        type: "article",
        category: "mental_health",
        tags: ["exam", "stress", "mentalhealth", "wellbeing"],
        isFeatured: true,
      },
      {
        title: "Guided Meditation for Students",
        description: "YouTube playlist with guided meditation sessions specifically designed for students.",
        url: "https://www.youtube.com/playlist?list=PLui6E6-UWLYE2L7JRvTcv3aAkGCSKQKx",
        type: "video",
        category: "mental_health",
        tags: ["meditation", "mentalhealth", "relaxation", "mindfulness"],
        isFeatured: true,
      },
      {
        title: "Campus Counseling Services",
        description: "Contact information for on-campus mental health and counseling services.",
        url: "mailto:counseling@campus.edu",
        type: "contact",
        category: "mental_health",
        tags: ["counseling", "support", "mentalhealth"],
      },

      // Academics & Study Help
      {
        title: "DSA Complete Course - FreeCodeCamp",
        description: "Comprehensive Data Structures and Algorithms course covering all essential topics.",
        url: "https://www.youtube.com/watch?v=8hly31xKli0",
        type: "video",
        category: "academics",
        tags: ["dsa", "algorithms", "datastructures", "programming"],
        isFeatured: true,
      },
      {
        title: "DBMS Complete Course",
        description: "Database Management Systems full course with SQL, normalization, and more.",
        url: "https://www.youtube.com/watch?v=kBdlM6hNDAE",
        type: "video",
        category: "academics",
        tags: ["dbms", "database", "sql", "first_year"],
        isFeatured: true,
      },
      {
        title: "Operating Systems - NPTEL",
        description: "Complete Operating Systems course from NPTEL covering processes, memory, and file systems.",
        url: "https://www.youtube.com/playlist?list=PLbMVogVj5nJQ2vsW_hmyvVfOe2-zn0aXq",
        type: "video",
        category: "academics",
        tags: ["os", "operatingsystems", "systems"],
      },
      {
        title: "Computer Networks - Gate Smashers",
        description: "Complete Computer Networks course with easy explanations.",
        url: "https://www.youtube.com/playlist?list=PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_",
        type: "video",
        category: "academics",
        tags: ["networks", "cn", "networking"],
      },
      {
        title: "DSA Cheat Sheet",
        description: "Quick reference cheat sheet for common data structures and algorithms.",
        url: "https://www.interviewbit.com/data-structure-cheat-sheet/",
        type: "article",
        category: "academics",
        tags: ["dsa", "cheatsheet", "reference"],
      },

      // Career & Opportunities
      {
        title: "Resume Building Tips for Tech Students",
        description: "Essential tips and templates for building a strong tech resume.",
        url: "https://www.themuse.com/advice/resume-tips",
        type: "article",
        category: "career",
        tags: ["resume", "career", "placements", "job"],
        isFeatured: true,
      },
      {
        title: "LeetCode Patterns - Blind 75",
        description: "Complete guide to LeetCode patterns and Blind 75 problem set.",
        url: "https://www.teamblind.com/post/New-Year-Gift---Curated-List-of-Top-75-LeetCode-Questions-to-Save-Your-Time-OaM1orEU",
        type: "article",
        category: "career",
        tags: ["leetcode", "coding", "placements", "interview"],
        isFeatured: true,
      },
      {
        title: "Tech Interview Preparation Guide",
        description: "Comprehensive guide to preparing for technical interviews at top companies.",
        url: "https://www.interviewbit.com/technical-interview-questions/",
        type: "article",
        category: "career",
        tags: ["interview", "placements", "career", "tech"],
      },

      // Campus Life & Communities
      {
        title: "Coding Club Discord",
        description: "Join our coding club Discord server for discussions, study groups, and coding challenges.",
        url: "https://discord.gg/codingclub",
        type: "community",
        category: "campus_life",
        tags: ["community", "coding", "discord"],
      },
      {
        title: "Study Group WhatsApp",
        description: "Join study groups for various courses and connect with peers.",
        url: "https://chat.whatsapp.com/studygroups",
        type: "community",
        category: "campus_life",
        tags: ["study", "community", "whatsapp"],
      },

      // Emergency & Support
      {
        title: "Campus Security Emergency",
        description: "24/7 campus security hotline for emergencies.",
        url: "tel:+1234567890",
        type: "contact",
        category: "emergency",
        tags: ["emergency", "security", "help"],
      },
      {
        title: "Student Support Services",
        description: "Contact information for student support services including financial aid, housing, and more.",
        url: "mailto:support@campus.edu",
        type: "contact",
        category: "emergency",
        tags: ["support", "help", "services"],
      },
    ];

    // Insert resources only if they don't already exist (by title)
    const inserted = [];
    for (const resource of sampleResources) {
      const existing = await Resource.findOne({ title: resource.title });
      if (!existing) {
        const newResource = await Resource.create(resource);
        inserted.push(newResource);
      }
    }

    return res.json({
      message: `Seeded ${inserted.length} new resources. ${sampleResources.length - inserted.length} already existed.`,
      inserted: inserted.length,
    });
  } catch (err) {
    console.error("SEED RESOURCES ERROR:", err);
    return res.status(500).json({ message: "Failed to seed resources" });
  }
});

/**
 * POST /api/resources
 * Create a new resource (optional - for future admin features)
 */
router.post("/", async (req, res) => {
  try {
    const { title, description, url, type, category, tags, courseId, isFeatured } = req.body;

    if (!title || !url || !type || !category) {
      return res.status(400).json({
        message: "Title, url, type, and category are required",
      });
    }

    const resource = await Resource.create({
      title: title.trim(),
      description: description?.trim() || "",
      url: url.trim(),
      type,
      category,
      tags: tags || [],
      course: courseId || null,
      isFeatured: isFeatured || false,
    });

    await resource.populate("course", "name code");

    return res.status(201).json(resource);
  } catch (err) {
    console.error("CREATE RESOURCE ERROR:", err);
    return res.status(500).json({ message: "Failed to create resource" });
  }
});

export default router;
