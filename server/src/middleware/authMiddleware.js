import jwt from "jsonwebtoken";
import JWT_SECRET from "../config/jwt.js";

export const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      console.log("[AUTH] No authorization header");
      return res.status(401).json({ message: "No token provided" });
    }

    if (!authHeader.startsWith("Bearer ")) {
      console.log("[AUTH] Invalid authorization header format");
      return res.status(401).json({ message: "Invalid token format" });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      console.log("[AUTH] Token is empty");
      return res.status(401).json({ message: "No token provided" });
    }

    if (!JWT_SECRET) {
      console.error("[AUTH ERROR] JWT_SECRET is not configured");
      return res.status(500).json({ message: "Server configuration error" });
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    if (!decoded.userId) {
      console.log("[AUTH] Token missing userId");
      return res.status(401).json({ message: "Invalid token" });
    }

    req.userId = decoded.userId;
    next();
  } catch (err) {
    console.error("[AUTH ERROR]:", {
      message: err.message,
      name: err.name,
    });

    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token" });
    }
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired" });
    }

    return res.status(401).json({ message: "Unauthorized" });
  }
};
