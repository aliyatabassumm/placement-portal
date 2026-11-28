const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { TrainingSession, Attendance, StudentProfile } = require("../models");

// GET /api/admin/attendance/sessions
const listSessions = asyncHandler(async (req, res) => {
  const sessions = await TrainingSession.find()
    .populate("program", "title")
    .sort({ sessionDate: -1 });
  res.json({ success: true, sessions });
});

// POST /api/admin/attendance/sessions
const createSession = asyncHandler(async (req, res) => {
  const { program, topic, sessionDate, startTime, endTime, venue, trainerName } = req.body;
  if (!program || !topic || !sessionDate) {
    throw ApiError.badRequest("Program, topic and session date are required");
  }
  const session = await TrainingSession.create({
    program,
    topic: String(topic).trim(),
    sessionDate,
    startTime: startTime || "",
    endTime: endTime || "",
    venue: venue || "",
    trainerName: trainerName || "",
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, session });
});

// GET /api/admin/attendance/sessions/:id
// Returns every student with their status for this session, plus overall percentages
const getSessionAttendance = asyncHandler(async (req, res) => {
  const students = await StudentProfile.find().populate("userId", "name").sort({ usn: 1 });
  const records = await Attendance.find({ session: req.params.id });
  const statusMap = Object.fromEntries(records.map((r) => [String(r.student), r.status]));

  const rows = students.map((s) => ({
    studentId: s._id,
    usn: s.usn,
    name: s.userId?.name,
    status: statusMap[String(s._id)] || "absent",
  }));
  res.json({ success: true, rows });
});

// POST /api/admin/attendance/sessions/:id/mark
// Body: { records: [{ studentId, status }] }
const markAttendance = asyncHandler(async (req, res) => {
  const { records } = req.body;
  if (!Array.isArray(records)) throw ApiError.badRequest("Records must be a list");

  const session = await TrainingSession.findById(req.params.id);
  if (!session) throw ApiError.notFound("Session not found");

  for (const r of records) {
    if (!["present", "absent", "late"].includes(r.status)) continue;
    await Attendance.findOneAndUpdate(
      { session: session._id, student: r.studentId },
      { status: r.status, markedBy: req.user._id },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
  res.json({ success: true, message: "Attendance saved" });
});

// GET /api/admin/attendance/summary
// Attendance percentage per student across all sessions
const attendanceSummary = asyncHandler(async (req, res) => {
  const totalSessions = await TrainingSession.countDocuments({ isCancelled: false });
  const students = await StudentProfile.find().populate("userId", "name").sort({ usn: 1 });
  const attended = await Attendance.aggregate([
    { $match: { status: { $in: ["present", "late"] } } },
    { $group: { _id: "$student", count: { $sum: 1 } } },
  ]);
  const attendedMap = Object.fromEntries(attended.map((a) => [String(a._id), a.count]));

  const summary = students.map((s) => {
    const count = attendedMap[String(s._id)] || 0;
    return {
      usn: s.usn,
      name: s.userId?.name,
      attended: count,
      totalSessions,
      percentage: totalSessions ? Math.round((count / totalSessions) * 100) : 0,
    };
  });
  res.json({ success: true, summary });
});

module.exports = { listSessions, createSession, getSessionAttendance, markAttendance, attendanceSummary };