const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { Application, PlacementDrive, StudentProfile } = require("../models");

// GET /api/student/drives
const listOpenDrives = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) throw ApiError.notFound("Student profile not found");

  const drives = await PlacementDrive.find({ isActive: true })
    .populate("company", "name location package")
    .sort({ applicationDeadline: 1 });

  const applied = await Application.find({ student: profile._id }).select("drive status");
  const appliedMap = Object.fromEntries(applied.map((a) => [String(a.drive), a.status]));

  const result = drives.map((d) => ({
    ...d.toObject(),
    applicationStatus: appliedMap[String(d._id)] || null,
  }));

  res.json({ success: true, drives: result });
});

// POST /api/student/drives/:id/apply
const applyToDrive = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) throw ApiError.notFound("Student profile not found");

  const drive = await PlacementDrive.findById(req.params.id);
  if (!drive || !drive.isActive) throw ApiError.notFound("Placement drive not found");
  if (new Date(drive.applicationDeadline) < new Date()) {
    throw ApiError.badRequest("The application deadline for this drive has passed");
  }

  const existing = await Application.findOne({ drive: drive._id, student: profile._id });
  if (existing) throw ApiError.conflict("You have already applied to this drive");

  const application = await Application.create({
    drive: drive._id,
    student: profile._id,
    company: drive.company,
    status: "Applied",
    statusHistory: [{ status: "Applied", changedBy: req.user._id, remarks: "Applied by student" }],
  });

  res.status(201).json({ success: true, message: "Application submitted", application });
});

module.exports = { listOpenDrives, applyToDrive };