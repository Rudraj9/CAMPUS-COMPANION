import express from "express";
import Post from "../models/Post.js";
import Comment from "../models/Comment.js";

const router = express.Router();

/**
 * GET TRENDING TAGS
 */
router.get("/tags", async (req, res) => {
  try {
    const since = new Date();
    since.setHours(since.getHours() - 24); // Last 24 hours

    const trendingTags = await Post.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $unwind: "$tags" },
      {
        $group: {
          _id: "$tags",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const result = trendingTags.map((item) => ({
      tag: `#${item._id}`,
      count: item.count
    }));

    return res.json(result);
  } catch (err) {
    console.error("GET TRENDING TAGS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch trending tags" });
  }
});

/**
 * GET TRENDING POSTS
 */
router.get("/posts", async (req, res) => {
  try {
    const since = new Date();
    since.setHours(since.getHours() - 24); // Last 24 hours

    // Get posts from last 24 hours
    const posts = await Post.find({ createdAt: { $gte: since } })
      .populate("user", "name email")
      .populate("course", "name code")
      .sort({ createdAt: -1 });

    // Get comment counts for each post and calculate scores
    const postsWithScores = await Promise.all(
      posts.map(async (post) => {
        const commentsCount = await Comment.countDocuments({ post: post._id });
        const likesCount = post.likes ? post.likes.length : 0;
        const score = likesCount * 2 + commentsCount * 1;

        const postObj = post.toObject();
        if (postObj.isAnonymous) {
          postObj.user = { name: "Anonymous" };
        }

        return {
          post: postObj,
          score,
          likesCount,
          commentsCount
        };
      })
    );

    // Sort by score DESC and limit to 10
    const sorted = postsWithScores
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    return res.json(sorted);
  } catch (err) {
    console.error("GET TRENDING POSTS ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch trending posts" });
  }
});

export default router;
