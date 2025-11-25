import express from "express";
import DirectMessage from "../models/DirectMessage.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * POST /api/dm/send
 * Send a direct message
 */
router.post("/send", async (req, res) => {
  try {
    const { toUserId, message } = req.body;
    const fromUserId = req.userId;

    if (!toUserId || !message || !message.trim()) {
      return res.status(400).json({
        message: "toUserId and message are required",
      });
    }

    if (fromUserId === toUserId) {
      return res.status(400).json({
        message: "Cannot send message to yourself",
      });
    }

    const directMessage = await DirectMessage.create({
      from: fromUserId,
      to: toUserId,
      message: message.trim(),
    });

    // Populate user info
    await directMessage.populate("from", "name email");
    await directMessage.populate("to", "name email");

    return res.status(201).json(directMessage);
  } catch (err) {
    console.error("SEND DM ERROR:", err);
    return res.status(500).json({ message: "Failed to send message" });
  }
});

/**
 * GET /api/dm/conversation/:userId
 * Get all messages between current user and another user
 */
router.get("/conversation/:userId", async (req, res) => {
  try {
    const currentUserId = req.userId;
    const otherUserId = req.params.userId;

    const messages = await DirectMessage.find({
      $or: [
        { from: currentUserId, to: otherUserId },
        { from: otherUserId, to: currentUserId },
      ],
    })
      .populate("from", "name email")
      .populate("to", "name email")
      .sort({ createdAt: 1 })
      .lean();

    return res.json(messages);
  } catch (err) {
    console.error("GET CONVERSATION ERROR:", err);
    return res.status(500).json({ message: "Failed to fetch conversation" });
  }
});

export default router;

