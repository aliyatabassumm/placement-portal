const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const bcrypt = require("bcryptjs");
const { StudentProfile, User } = require("../models");

// GET /api/admin/students?search=&branch=&page=1&limit=10
const listStudents = asyncHandler(async (req, res) => {
  const { search = "", branch = "", page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, Number(page));
  const perPage = Math.min(50, Math.max(1, Number(limit)));

  const filter = {};
  if (branch) filter.branch = branch;
  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.usn = regex;
  }

  const [students, total] = await Promise.all([
    StudentProfile.find(filter)
      .populate("userId", "name email isActive")
      .sort({ usn: 1 })
      .skip((pageNum - 1) * perPage)
      .limit(perPage),
    StudentProfile.countDocuments(filter),
  ]);

  res.json({
    success: true,
    students,
    pagination: { page: pageNum, limit: perPage, total, pages: Math.ceil(total / perPage) },
  });
});

// GET /api/admin/students/export
// Returns all students as a CSV file
const exportStudents = asyncHandler(async (req, res) => {
  const students = await StudentProfile.find()
    .populate("userId", "name email")
    .sort({ usn: 1 });

  const header = ["USN", "Name", "Email", "Branch", "CGPA", "Graduation Year", "Active Backlogs", "Profile Completion"];
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = students.map((s) => [
    s.usn,
    s.userId?.name,
    s.userId?.email,
    s.branch,
    s.cgpa,
    s.graduationYear,
    s.activeBacklogs,
    s.profileCompletion,
  ].map(escape).join(","));

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=students.csv");
  res.send([header.join(","), ...rows].join("\n"));
});

// POST /api/admin/students
const createStudent = asyncHandler(async (req, res) => {
  const { name, email, usn, password, branch, cgpa, graduationYear, tenthPercentage, twelfthPercentage, activeBacklogs } = req.body;
  if (!name || !email || !usn || !password) {
    throw ApiError.badRequest("Name, email, USN and password are required");
  }
  if (String(password).length < 8) {
    throw ApiError.badRequest("Password must be at least 8 characters");
  }

  const user = await User.create({
    name: String(name).trim(),
    email: String(email).toLowerCase().trim(),
    password: await bcrypt.hash(password, 10),
    role: "student",
  });

  const profile = await StudentProfile.create({
    userId: user._id,
    usn: String(usn).trim(),
    branch: branch || "",
    cgpa: Number(cgpa) || 0,
    graduationYear: Number(graduationYear) || null,
    tenthPercentage: Number(tenthPercentage) || 0,
    twelfthPercentage: Number(twelfthPercentage) || 0,
    activeBacklogs: Number(activeBacklogs) || 0,
    isVerified: true,
  });

  res.status(201).json({ success: true, message: "Student created", profile });
});

// PUT /api/admin/students/:id
const updateStudent = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findById(req.params.id);
  if (!profile) throw ApiError.notFound("Student not found");

  const verifiedFields = ["usn", "branch", "cgpa", "graduationYear", "tenthPercentage", "twelfthPercentage", "activeBacklogs", "isVerified"];
  for (const field of verifiedFields) {
    if (req.body[field] !== undefined) profile[field] = req.body[field];
  }
  await profile.save();

  if (req.body.name || req.body.isActive !== undefined) {
    const update = {};
    if (req.body.name) update.name = String(req.body.name).trim();
    if (req.body.isActive !== undefined) update.isActive = Boolean(req.body.isActive);
    await User.findByIdAndUpdate(profile.userId, update);
  }

  res.json({ success: true, message: "Student updated", profile });
});

// DELETE /api/admin/students/:id
const deleteStudent = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findById(req.params.id);
  if (!profile) throw ApiError.notFound("Student not found");
  await User.findByIdAndDelete(profile.userId);
  await StudentProfile.findByIdAndDelete(profile._id);
  res.json({ success: true, message: "Student deleted" });
});

module.exports = { listStudents, exportStudents, createStudent, updateStudent, deleteStudent };