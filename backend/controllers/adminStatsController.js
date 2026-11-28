const asyncHandler = require("../utils/asyncHandler");
const { StudentProfile } = require("../models");

// GET /api/admin/stats
const getStats = asyncHandler(async (req, res) => {
  const [totalStudents, avgCgpa, avgCompletion, byBranch] = await Promise.all([
    StudentProfile.countDocuments(),
    StudentProfile.aggregate([{ $group: { _id: null, avg: { $avg: "$cgpa" } } }]),
    StudentProfile.aggregate([{ $group: { _id: null, avg: { $avg: "$profileCompletion" } } }]),
    StudentProfile.aggregate([
      { $group: { _id: "$branch", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    stats: {
      totalStudents,
      averageCgpa: Number((avgCgpa[0]?.avg || 0).toFixed(2)),
      averageCompletion: Math.round(avgCompletion[0]?.avg || 0),
      byBranch: byBranch.map((b) => ({ branch: b._id || "Unknown", count: b.count })),
    },
  });
});

module.exports = { getStats };