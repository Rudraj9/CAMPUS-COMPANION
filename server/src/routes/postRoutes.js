import express from "express";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
import Course from "../models/Course.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * CREATE POST
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { content, tags, courseId, isAnonymous } = req.body;

    const post = await Post.create({
      user: req.userId,
      content,
      tags: tags || [],
      course: courseId || null,
      isAnonymous: isAnonymous || false
    });

    res.status(201).json(post);
  } catch (err) {
    console.error("CREATE POST ERROR:", err);
    res.status(500).json({ message: "Failed to create post" });
  }
});

/**
 * GET ALL POSTS
 */
router.get("/", async (req, res) => {
  try {
    const { courseId, tag } = req.query;

    let filter = {};
    if (courseId) filter.course = courseId;
    if (tag) filter.tags = tag;

    const posts = await Post.find(filter)
      .populate("user", "name email")
      .populate("course", "name code")
      .sort({ createdAt: -1 });

    // handle anonymous posts
    const result = posts.map((p) => {
      const obj = p.toObject();
      if (obj.isAnonymous) obj.user = { name: "Anonymous" };
      return obj;
    });

    res.json(result);
  } catch (err) {
    console.error("GET POSTS ERROR:", err);
    res.status(500).json({ message: "Failed to load posts" });
  }
});

/**
 * SEARCH POSTS
 */
router.get("/search", async (req, res) => {
  try {
    const { query } = req.query;

    if (!query || !query.trim()) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const searchQuery = query.trim();
    let filter = {};

    // A) If query begins with "#" → tag search
    if (searchQuery.startsWith("#")) {
      const tag = searchQuery.substring(1).toLowerCase();
      filter.tags = { $regex: tag, $options: "i" };
    }
    // B) If query matches a course code → search posts from that course
    else if (/^[A-Z]{3}\d{3}$/i.test(searchQuery)) {
      // Pattern matches course codes like CSE201, MTH201
      const course = await Course.findOne({
        code: { $regex: new RegExp(`^${searchQuery}$`, "i") }
      });

      if (course) {
        filter.course = course._id;
      } else {
        // Course not found, return empty results
        return res.json([]);
      }
    }
    // C) Otherwise: full text search
    else {
      filter.$or = [
        { content: { $regex: searchQuery, $options: "i" } },
        { tags: { $regex: searchQuery, $options: "i" } }
      ];
    }

    const posts = await Post.find(filter)
      .populate("user", "name email")
      .populate("course", "name code")
      .sort({ createdAt: -1 });

    // Handle anonymous posts
    const result = posts.map((p) => {
      const obj = p.toObject();
      if (obj.isAnonymous) obj.user = { name: "Anonymous" };
      return obj;
    });

    return res.json(result);
  } catch (err) {
    console.error("SEARCH POSTS ERROR:", err);
    return res.status(500).json({ message: "Failed to search posts" });
  }
});

/**
 * LIKE / UNLIKE A POST
 */
router.post("/:id/like", authMiddleware, async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.userId;

    const post = await Post.findById(postId);

    if (!post) return res.status(404).json({ message: "Post not found" });

    const alreadyLiked = post.likes.includes(userId);

    if (alreadyLiked) {
      // UNLIKE
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      // LIKE
      post.likes.push(userId);
    }

    await post.save();

    res.json({ 
      message: alreadyLiked ? "Unliked" : "Liked", 
      likesCount: post.likes.length 
    });
  } catch (err) {
    console.error("LIKE ERROR:", err);
    res.status(500).json({ message: "Failed to like/unlike post" });
  }
});

/**
 * ADD COMMENT
 */
router.post("/:id/comments", authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    const postId = req.params.id;

    const comment = await Comment.create({
      post: postId,
      user: req.userId,
      content
    });

    res.status(201).json(comment);
  } catch (err) {
    console.error("COMMENT ERROR:", err);
    res.status(500).json({ message: "Failed to add comment" });
  }
});

/**
 * GET COMMENTS OF A POST
 */
router.get("/:id/comments", async (req, res) => {
  try {
    const postId = req.params.id;

    const comments = await Comment.find({ post: postId })
      .populate("user", "name email")
      .sort({ createdAt: 1 });

    res.json(comments);
  } catch (err) {
    console.error("FETCH COMMENTS ERROR:", err);
    res.status(500).json({ message: "Failed to fetch comments" });
  }
});

export default router;
