import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Ensure .env is loaded with correct path (in case this is imported before index.js)
dotenv.config({ path: join(__dirname, "..", "..", ".env") });

/**
 * Centralized JWT configuration
 * Ensures consistent secret usage across all JWT operations
 */
const JWT_SECRET = process.env.JWT_SECRET || "devsecret";

if (!process.env.JWT_SECRET) {
  console.warn(
    "⚠️  WARNING: JWT_SECRET not found in environment variables. Using default 'devsecret'."
  );
  console.warn(
    "⚠️  This is insecure for production. Set JWT_SECRET in your .env file."
  );
}

export default JWT_SECRET;

