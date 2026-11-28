const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { AptitudeTest, AptitudeResult, StudentProfile } = require("../models");

// GET /api/admin/aptitude/tests
const listTests = asyncHandler(async (req, res) => {
  const tests = await AptitudeTest.find().sort({ testDate: -1 });
  res.json({ success: true, tests });
});

// POST /api/admin/aptitude/tests
const createTest = asyncHandler(async (req, res) => {
  const { title, description, testDate, totalMarks } = req.body;
  if (!title || !testDate || !totalMarks) {
    throw ApiError.badRequest("Title, test date and total marks are required");
  }
  const test = await AptitudeTest.create({
    title: String(title).trim(),
    description: description || "",
    testDate,
    totalMarks: Number(totalMarks),
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, test });
});

// DELETE /api/admin/aptitude/tests/:id
const deleteTest = asyncHandler(async (req, res) => {
  const test = await AptitudeTest.findByIdAndDelete(req.params.id);
  if (!test) throw ApiError.notFound("Test not found");
  await AptitudeResult.deleteMany({ test: test._id });
  res.json({ success: true, message: "Test deleted" });
});

// GET /api/admin/aptitude/tests/:id/results
// Returns every student with their marks for this test, plus rank
const getTestResults = asyncHandler(async (req, res) => {
  const test = await AptitudeTest.findById(req.params.id);
  if (!test) throw ApiError.notFound("Test not found");

  const students = await StudentProfile.find().populate("userId", "name").sort({ usn: 1 });
  const results = await AptitudeResult.find({ test: test._id });
  const map = Object.fromEntries(results.map((r) => [String(r.student), r]));

  const rows = students.map((s) => ({
    studentId: s._id,
    usn: s.usn,
    name: s.userId?.name,
    marksObtained: map[String(s._id)]?.marksObtained ?? null,
    percentage: map[String(s._id)]?.percentage ?? null,
  }));

  const ranked = rows
    .filter((r) => r.marksObtained !== null)
    .sort((a, b) => b.marksObtained - a.marksObtained);
  ranked.forEach((r, i) => (r.rank = i + 1));

  res.json({ success: true, test, rows });
});

// POST /api/admin/aptitude/tests/:id/results
// Body: { records: [{ studentId, marksObtained }] }
const saveResults = asyncHandler(async (req, res) => {
  const { records } = req.body;
  if (!Array.isArray(records)) throw ApiError.badRequest("Records must be a list");

  const test = await AptitudeTest.findById(req.params.id);
  if (!test) throw ApiError.notFound("Test not found");

  for (const r of records) {
    if (r.marksObtained === "" || r.marksObtained === null || r.marksObtained === undefined) continue;
    const marks = Number(r.marksObtained);
    if (Number.isNaN(marks) || marks < 0 || marks > test.totalMarks) {
      throw ApiError.badRequest(`Marks must be between 0 and ${test.totalMarks}`);
    }
    const percentage = Math.round((marks / test.totalMarks) * 100);
    await AptitudeResult.findOneAndUpdate(
      { test: test._id, student: r.studentId },
      { marksObtained: marks, percentage, enteredBy: req.user._id },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
  res.json({ success: true, message: "Results saved" });
});

module.exports = { listTests, createTest, deleteTest, getTestResults, saveResults };