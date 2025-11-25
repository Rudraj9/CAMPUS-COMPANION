import express from "express";
import Mood from "../models/Mood.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// POST → mood checkin
router.post("/checkin", authMiddleware, async (req, res) => {
  try {
    const { moodType, note } = req.body;

    const mood = await Mood.create({
      user: req.userId,
      moodType,
      note
    });

    res.status(201).json(mood);
  } catch (err) {
    console.error("MOOD CHECKIN ERROR:", err);
    res.status(500).json({ message: "Failed to save mood" });
  }
});

// GET → mood history
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const moods = await Mood.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(30);

    res.json(moods);
  } catch (err) {
    console.error("MOOD HISTORY ERROR:", err);
    res.status(500).json({ message: "Failed to fetch mood history" });
  }
});

export default router;
