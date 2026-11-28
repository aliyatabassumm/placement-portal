const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { StudentProfile, Attendance, TrainingSession, AptitudeResult, AptitudeTest, PlacementDrive, Announcement } = require("../models");

// GET /api/student/summary
const getSummary = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) throw ApiError.notFound("Student profile not found");

  // Attendance
  const totalSessions = await TrainingSession.countDocuments({ isCancelled: false });
  const attended = await Attendance.countDocuments({
    student: profile._id,
    status: { $in: ["present", "late"] },
  });
  const attendancePercentage = totalSessions ? Math.round((attended / totalSessions) * 100) : 0;

  // Aptitude
  const results = await AptitudeResult.find({ student: profile._id })
    .populate("test", "title totalMarks testDate")
    .sort({ createdAt: -1 });
  const aptitude = results.map((r) => ({
    title: r.test?.title,
    marksObtained: r.marksObtained,
    totalMarks: r.test?.totalMarks,
    percentage: r.percentage,
  }));

  // Upcoming drives
  const drives = await PlacementDrive.find({
    isActive: true,
    applicationDeadline: { $gte: new Date() },
  })
    .populate("company", "name")
    .sort({ applicationDeadline: 1 })
    .limit(5);

  // Announcements for all students, or for this student's branch
  const announcements = await Announcement.find({
    isActive: true,
    $or: [{ audience: "all" }, { targetBranches: profile.branch }],
  })
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    success: true,
    summary: {
      attendance: { attended, totalSessions, percentage: attendancePercentage },
      aptitude,
      drives: drives.map((d) => ({
        _id: d._id,
        title: d.title,
        company: d.company?.name,
        applicationDeadline: d.applicationDeadline,
      })),
      announcements: announcements.map((a) => ({
        _id: a._id,
        title: a.title,
        message: a.message,
        createdAt: a.createdAt,
      })),
    },
  });
});

module.exports = { getSummary };