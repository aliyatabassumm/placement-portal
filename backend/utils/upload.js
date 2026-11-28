const multer = require("multer");
const path = require("path");
const fs = require("fs");
const ApiError = require("./ApiError");

const photosDir = path.join(__dirname, "..", "uploads", "photos");
const resumesDir = path.join(__dirname, "..", "uploads", "resumes");
fs.mkdirSync(photosDir, { recursive: true });
fs.mkdirSync(resumesDir, { recursive: true });

const makeName = (req, file) =>
  `${req.user._id}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`;

const photoUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, photosDir),
    filename: (req, file, cb) => cb(null, makeName(req, file)),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext) || !file.mimetype.startsWith("image/")) {
      return cb(ApiError.badRequest("Photo must be a JPG, PNG, or WEBP image"));
    }
    cb(null, true);
  },
}).single("photo");

const resumeUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, resumesDir),
    filename: (req, file, cb) => cb(null, makeName(req, file)),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".pdf" || file.mimetype !== "application/pdf") {
      return cb(ApiError.badRequest("Resume must be a PDF file"));
    }
    cb(null, true);
  },
}).single("resume");

module.exports = { photoUpload, resumeUpload };