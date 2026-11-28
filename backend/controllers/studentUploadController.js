const fs = require("fs");
const path = require("path");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { StudentProfile } = require("../models");
const { calculateCompletion } = require("./studentController");

// Deletes an old uploaded file so the folder doesn't fill with unused files
const removeOldFile = (relativePath) => {
  if (!relativePath) return;
  fs.promises.unlink(path.join(__dirname, "..", relativePath)).catch(() => {});
};

// POST /api/student/profile/photo
const uploadPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest("Please choose a photo to upload");
  }

  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) {
    fs.promises.unlink(req.file.path).catch(() => {});
    throw ApiError.notFound("Student profile not found");
  }

  removeOldFile(profile.profilePhoto);
  profile.profilePhoto = `/uploads/photos/${req.file.filename}`;
  profile.profileCompletion = calculateCompletion(profile);
  await profile.save();

  res.json({ success: true, message: "Photo uploaded", profile });
});

// POST /api/student/profile/resume
const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest("Please choose a PDF resume to upload");
  }

  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) {
    fs.promises.unlink(req.file.path).catch(() => {});
    throw ApiError.notFound("Student profile not found");
  }

  removeOldFile(profile.resumePath);
  profile.resumePath = `/uploads/resumes/${req.file.filename}`;
  profile.profileCompletion = calculateCompletion(profile);
  await profile.save();

  res.json({ success: true, message: "Resume uploaded", profile });
});

module.exports = { uploadPhoto, uploadResume };