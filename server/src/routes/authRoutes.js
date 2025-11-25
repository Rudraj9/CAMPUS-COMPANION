import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import JWT_SECRET from "../config/jwt.js";

const router = express.Router();

/**
 * POST /api/auth/register
 * Body: { name, email, password, year?, branch? }
 */
router.post("/register", async (req, res) => {
  try {
    console.log("[REGISTER] Request received:", {
      body: { ...req.body, password: "***" },
      hasJWT_SECRET: !!JWT_SECRET,
    });

    const { name, email, password, year, branch } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    // Check if user already exists
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      year: year ? parseInt(year) : undefined,
      branch: branch ? branch.trim() : undefined,
    });

    // Generate JWT token
    if (!JWT_SECRET) {
      console.error("[REGISTER] JWT_SECRET is missing!");
      return res.status(500).json({ message: "Server configuration error" });
    }

    const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d",
    });

    console.log("[REGISTER] Success:", {
      userId: user._id.toString(),
      email: user.email,
      tokenGenerated: !!token,
    });

    return res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        year: user.year,
        branch: user.branch,
      },
    });
  } catch (err) {
    console.error("[REGISTER ERROR]:", err);
    
    // Handle MongoDB duplicate key error
    if (err.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }

    return res.status(500).json({ 
      message: err.message || "Failed to register user" 
    });
  }
});

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
router.post("/login", async (req, res) => {
  try {
    console.log("[LOGIN] Request received:", {
      email: req.body?.email,
      hasPassword: !!req.body?.password,
      hasJWT_SECRET: !!JWT_SECRET,
    });

    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      console.log("[LOGIN] User not found:", email.toLowerCase().trim());
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("[LOGIN] Password mismatch for user:", user.email);
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Generate JWT token
    if (!JWT_SECRET) {
      console.error("[LOGIN] JWT_SECRET is missing!");
      return res.status(500).json({ message: "Server configuration error" });
    }

    const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d",
    });

    console.log("[LOGIN] Success:", {
      userId: user._id.toString(),
      email: user.email,
      tokenGenerated: !!token,
    });

    return res.status(200).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        year: user.year,
        branch: user.branch,
      },
    });
  } catch (err) {
    console.error("[LOGIN ERROR]:", err);
    return res.status(500).json({ 
      message: err.message || "Failed to login" 
    });
  }
});

export default router;
