const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { PlacementDrive, Company } = require("../models");

// GET /api/admin/drives
const listDrives = asyncHandler(async (req, res) => {
  const drives = await PlacementDrive.find()
    .populate("company", "name")
    .sort({ applicationDeadline: 1 });
  res.json({ success: true, drives });
});

// POST /api/admin/drives
const createDrive = asyncHandler(async (req, res) => {
  const { company, title, description, applicationDeadline, driveDate, venue, packageOffered } = req.body;
  if (!company || !title || !applicationDeadline) {
    throw ApiError.badRequest("Company, title and application deadline are required");
  }

  const exists = await Company.exists({ _id: company });
  if (!exists) throw ApiError.badRequest("Selected company does not exist");

  const drive = await PlacementDrive.create({
    company,
    title: String(title).trim(),
    description: description || "",
    applicationDeadline,
    driveDate: driveDate || null,
    venue: venue || "",
    packageOffered: Number(packageOffered) || 0,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, drive });
});

// DELETE /api/admin/drives/:id
const deleteDrive = asyncHandler(async (req, res) => {
  const drive = await PlacementDrive.findByIdAndDelete(req.params.id);
  if (!drive) throw ApiError.notFound("Drive not found");
  res.json({ success: true, message: "Drive deleted" });
});

module.exports = { listDrives, createDrive, deleteDrive };