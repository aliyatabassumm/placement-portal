const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { Announcement } = require("../models");

// GET /api/admin/announcements
const listAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find().sort({ createdAt: -1 });
  res.json({ success: true, announcements });
});

// POST /api/admin/announcements
const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, audience, targetBranches } = req.body;
  if (!title || !message) {
    throw ApiError.badRequest("Title and message are required");
  }

  const announcement = await Announcement.create({
    title: String(title).trim(),
    message: String(message).trim(),
    audience: audience === "selected" ? "selected" : "all",
    targetBranches: Array.isArray(targetBranches) ? targetBranches : [],
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, announcement });
});

// DELETE /api/admin/announcements/:id
const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findByIdAndDelete(req.params.id);
  if (!announcement) throw ApiError.notFound("Announcement not found");
  res.json({ success: true, message: "Announcement deleted" });
});

module.exports = { listAnnouncements, createAnnouncement, deleteAnnouncement };