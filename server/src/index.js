// CRITICAL: Load .env FIRST before any other imports
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from server directory (parent of src)
dotenv.config({ path: join(__dirname, "..", ".env") });

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";

// Import routes
import authRoutes from "./routes/authRoutes.js";
import moodRoutes from "./routes/moodRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import trendingRoutes from "./routes/trendingRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import directMessageRoutes from "./routes/directMessageRoutes.js";

// Initialize Express app
const app = express();

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug middleware to log all requests
app.use((req, res, next) => {
  if (req.path.startsWith("/api/auth")) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  }
  next();
});

// Connect to MongoDB
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/mood", moodRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/trending", trendingRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/dm", directMessageRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ message: "Campus Companion API is running" });
});

// Error handling middleware (must be after routes)
app.use((err, req, res, next) => {
  console.error("Global error handler:", err);
  if (!res.headersSent) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// 404 handler (must be last)
app.use((req, res) => {
  if (!res.headersSent) {
    res.status(404).json({ error: "Route not found" });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Auth routes available at: http://localhost:${PORT}/api/auth/register`);
  console.log(`Auth routes available at: http://localhost:${PORT}/api/auth/login`);
});
