const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { Application, PlacementDrive, StudentProfile } = require("../models");
const { checkEligibility } = require("../services/eligibilityService");

// GET /api/student/drives
const listOpenDrives = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) throw ApiError.notFound("Student profile not found");

  const drives = await PlacementDrive.find({ isActive: true })
    .populate("company")
    .sort({ applicationDeadline: 1 });

  const applied = await Application.find({ student: profile._id }).select("drive status");
  const appliedMap = Object.fromEntries(applied.map((a) => [String(a.drive), a.status]));

  const result = drives.map((d) => {
    const eligibility = d.company
      ? checkEligibility(profile, d.company)
      : { eligible: false, reasons: ["Company not found"] };
    return {
      ...d.toObject(),
      applicationStatus: appliedMap[String(d._id)] || null,
      eligible: eligibility.eligible,
      eligibilityReasons: eligibility.reasons,
    };
  });

  res.json({ success: true, drives: result });
});

// POST /api/student/drives/:id/apply
const applyToDrive = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) throw ApiError.notFound("Student profile not found");

  const drive = await PlacementDrive.findById(req.params.id).populate("company");
  if (!drive || !drive.isActive) throw ApiError.notFound("Placement drive not found");
  if (new Date(drive.applicationDeadline) < new Date()) {
    throw ApiError.badRequest("The application deadline for this drive has passed");
  }

  const eligibility = checkEligibility(profile, drive.company);
  if (!eligibility.eligible) {
    throw ApiError.forbidden(`You are not eligible: ${eligibility.reasons.join("; ")}`);
  }

  const existing = await Application.findOne({ drive: drive._id, student: profile._id });
  if (existing) throw ApiError.conflict("You have already applied to this drive");

  const application = await Application.create({
    drive: drive._id,
    student: profile._id,
    company: drive.company._id,
    status: "Applied",
    statusHistory: [{ status: "Applied", changedBy: req.user._id, remarks: "Applied by student" }],
  });

  res.status(201).json({ success: true, message: "Application submitted", application });
});

module.exports = { listOpenDrives, applyToDrive };