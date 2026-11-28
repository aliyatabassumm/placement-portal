const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { Company } = require("../models");

// GET /api/admin/companies
const listCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find().sort({ name: 1 });
  res.json({ success: true, companies });
});

// POST /api/admin/companies
const createCompany = asyncHandler(async (req, res) => {
  const { name, description, location, website, package: pkg, minCgpa, allowedBranches, applicationDeadline } = req.body;
  if (!name || !String(name).trim()) {
    throw ApiError.badRequest("Company name is required");
  }

  const company = await Company.create({
    name: String(name).trim(),
    description: description || "",
    location: location || "",
    website: website || "",
    package: Number(pkg) || 0,
    eligibility: {
      minCgpa: Number(minCgpa) || 0,
      allowedBranches: Array.isArray(allowedBranches) ? allowedBranches : [],
    },
    applicationDeadline: applicationDeadline || null,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, company });
});

// PUT /api/admin/companies/:id
// Updates eligibility rules and basic details
const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw ApiError.notFound("Company not found");

  const b = req.body;
  if (b.name !== undefined) company.name = String(b.name).trim();
  if (b.location !== undefined) company.location = b.location;
  if (b.package !== undefined) company.package = Number(b.package) || 0;

  const e = b.eligibility || {};
  company.eligibility = {
    minCgpa: Number(e.minCgpa) || 0,
    minTenthPercentage: Number(e.minTenthPercentage) || 0,
    minTwelfthPercentage: Number(e.minTwelfthPercentage) || 0,
    maxActiveBacklogs: Number(e.maxActiveBacklogs) || 0,
    allowedBranches: Array.isArray(e.allowedBranches) ? e.allowedBranches : [],
    allowedGraduationYears: Array.isArray(e.allowedGraduationYears) ? e.allowedGraduationYears : [],
    requiredSkills: Array.isArray(e.requiredSkills) ? e.requiredSkills : [],
  };

  await company.save();
  res.json({ success: true, message: "Company updated", company });
});

// DELETE /api/admin/companies/:id
const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndDelete(req.params.id);
  if (!company) throw ApiError.notFound("Company not found");
  res.json({ success: true, message: "Company deleted" });
});

module.exports = { listCompanies, createCompany, updateCompany, deleteCompany };