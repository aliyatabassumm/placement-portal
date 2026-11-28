const asyncHandler = require("../utils/asyncHandler");
const { Application, Company } = require("../models");

// GET /api/admin/reports
const getReports = asyncHandler(async (req, res) => {
  const companies = await Company.find().select("name");

  const counts = await Application.aggregate([
    {
      $group: {
        _id: "$company",
        applications: { $sum: 1 },
        selected: { $sum: { $cond: [{ $eq: ["$status", "Selected"] }, 1, 0] } },
      },
    },
  ]);

  const byCompany = Object.fromEntries(counts.map((c) => [String(c._id), c]));

  const companyStats = companies.map((c) => ({
    company: c.name,
    applications: byCompany[String(c._id)]?.applications || 0,
    selected: byCompany[String(c._id)]?.selected || 0,
  }));

  res.json({ success: true, companyStats });
});

module.exports = { getReports };