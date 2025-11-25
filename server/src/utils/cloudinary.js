import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { v2 as cloudinary } from "cloudinary";

// Ensure .env is loaded (in case this is imported before index.js)
// Use same path resolution as index.js
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "..", "..", ".env") });

// Configure Cloudinary with environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Debug log to confirm env values are loading
console.log("Cloudinary debug:", {
  cloud: process.env.CLOUDINARY_CLOUD_NAME || "missing",
  key: process.env.CLOUDINARY_API_KEY ? "present" : "missing",
  secret: process.env.CLOUDINARY_API_SECRET ? "present" : "missing",
});

/**
 * Upload buffer to Cloudinary
 * @param {Buffer} buffer - File buffer to upload
 * @param {string} folder - Cloudinary folder name
 * @returns {Promise<Object>} Cloudinary upload result
 */
export const uploadToCloudinary = async (buffer, folder) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder },
        (error, result) => {
          if (error) {
            console.error("CLOUDINARY UPLOAD ERROR:", error);
            return reject(error);
          }
          resolve(result);
        }
      )
      .end(buffer);
  });
};
