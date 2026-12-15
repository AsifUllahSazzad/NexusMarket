import multer from "multer";

// Store uploaded files temporarily in memory.
// Permanent private storage will be handled separately.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = {
    "image/jpeg": true,
    "image/png": true,
    "image/webp": true,
    "application/pdf": true,
  };

  if (!allowedMimeTypes[file.mimetype]) {
    return cb(
      new Error("Only JPEG, PNG, WEBP images and PDF documents are allowed."),
    );
  }

  cb(null, true);
};

console.log("---->Document Upload Done")
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB per file
    files: 4,
  },
});

export const merchantDocumentUpload = upload.fields([
  { name: "nidFront", maxCount: 1 },
  { name: "nidBack", maxCount: 1 },
  { name: "ownerPhoto", maxCount: 1 },
  { name: "tradeLicense", maxCount: 1 },

]);
