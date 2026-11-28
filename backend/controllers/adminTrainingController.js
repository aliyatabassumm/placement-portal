const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { TrainingProgram } = require("../models");

// GET /api/admin/training
const listPrograms = asyncHandler(async (req, res) => {
  const programs = await TrainingProgram.find().sort({ createdAt: -1 });
  res.json({ success: true, programs });
});

// POST /api/admin/training
const createProgram = asyncHandler(async (req, res) => {
  const { title, description, trainerName, trainerEmail, startDate, endDate, targetBranches } = req.body;
  if (!title || !String(title).trim()) {
    throw ApiError.badRequest("Program title is required");
  }

  const program = await TrainingProgram.create({
    title: String(title).trim(),
    description: description || "",
    trainer: { name: trainerName || "", email: trainerEmail || "" },
    startDate: startDate || null,
    endDate: endDate || null,
    targetBranches: Array.isArray(targetBranches) ? targetBranches : [],
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, program });
});

// DELETE /api/admin/training/:id
const deleteProgram = asyncHandler(async (req, res) => {
  const program = await TrainingProgram.findByIdAndDelete(req.params.id);
  if (!program) throw ApiError.notFound("Training program not found");
  res.json({ success: true, message: "Training program deleted" });
});

module.exports = { listPrograms, createProgram, deleteProgram };