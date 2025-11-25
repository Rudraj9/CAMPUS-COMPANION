import multer from "multer";

const storage = multer.memoryStorage();

// 1 MB limit
const MAX_SIZE = 1 * 1024 * 1024;

const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png"];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error("Only JPEG, JPG and PNG images are allowed"));
  }
  cb(null, true);
};

export const uploadSingleImage = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter,
}).single("file"); // field name: "file"
