const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { Application, StudentProfile, Company, InterviewRound } = require("../models");

const STATUSES = [
  "Applied", "Under Review", "Shortlisted", "Aptitude Test", "Technical Interview",
  "HR Interview", "Selected", "Rejected", "Offer Accepted", "Offer Declined",
];

// GET /api/hr/company
const getMyCompany = asyncHandler(async (req, res) => {
  if (!req.user.companyId) throw ApiError.notFound("No company linked to this account");
  const company = await Company.findById(req.user.companyId);
  if (!company) throw ApiError.notFound("Company not found");
  res.json({ success: true, company });
});

// GET /api/hr/applicants
const listApplicants = asyncHandler(async (req, res) => {
  if (!req.user.companyId) throw ApiError.notFound("No company linked to this account");

  const applications = await Application.find({ company: req.user.companyId })
    .populate({
      path: "student",
      select: "usn branch cgpa graduationYear profilePhoto resumePath",
      populate: { path: "userId", select: "name email" },
    })
    .populate("drive", "title applicationDeadline")
    .sort({ createdAt: -1 });

  res.json({ success: true, applications, statuses: STATUSES });
});

// PUT /api/hr/applicants/:id/status
const updateApplicantStatus = asyncHandler(async (req, res) => {
  if (!req.user.companyId) throw ApiError.notFound("No company linked to this account");

  const { status, remarks = "" } = req.body;
  if (!STATUSES.includes(status)) throw ApiError.badRequest("Invalid status");

  const application = await Application.findOne({ _id: req.params.id, company: req.user.companyId });
  if (!application) throw ApiError.notFound("Application not found");

  application.status = status;
  application.statusHistory.push({ status, changedBy: req.user._id, remarks });
  await application.save();

  res.json({ success: true, message: "Status updated", application });
});

// PUT /api/hr/applicants/:id/offer
const saveOffer = asyncHandler(async (req, res) => {
  if (!req.user.companyId) throw ApiError.notFound("No company linked to this account");

  const application = await Application.findOne({ _id: req.params.id, company: req.user.companyId });
  if (!application) throw ApiError.notFound("Application not found");

  const { ctc, joiningDate, offerLetterDate, notes } = req.body;
  application.offer = {
    ctc: ctc === "" || ctc === undefined ? null : Number(ctc),
    joiningDate: joiningDate || null,
    offerLetterDate: offerLetterDate || null,
    notes: notes || "",
  };
  await application.save();

  res.json({ success: true, message: "Offer details saved", application });
});

// POST /api/hr/applicants/:id/interviews
const scheduleInterview = asyncHandler(async (req, res) => {
  if (!req.user.companyId) throw ApiError.notFound("No company linked to this account");

  const { roundType, scheduledAt, venue } = req.body;
  if (!["Aptitude Test", "Technical Interview", "HR Interview"].includes(roundType)) {
    throw ApiError.badRequest("Invalid round type");
  }

  const application = await Application.findOne({ _id: req.params.id, company: req.user.companyId });
  if (!application) throw ApiError.notFound("Application not found");

  const roundNumber = (await InterviewRound.countDocuments({ application: application._id })) + 1;
  const round = await InterviewRound.create({
    application: application._id,
    roundType,
    roundNumber,
    scheduledAt: scheduledAt || null,
    venue: venue || "",
    conductedBy: req.user._id,
  });

  application.currentRound = roundNumber;
  await application.save();

  res.status(201).json({ success: true, message: "Interview scheduled", round });
});

// GET /api/hr/applicants/:id/interviews
const listInterviews = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, company: req.user.companyId });
  if (!application) throw ApiError.notFound("Application not found");
  const rounds = await InterviewRound.find({ application: application._id }).sort({ roundNumber: 1 });
  res.json({ success: true, rounds });
});

// PUT /api/hr/interviews/:roundId/result
const setInterviewResult = asyncHandler(async (req, res) => {
  const { result, feedback = "" } = req.body;
  if (!["pending", "passed", "failed", "absent"].includes(result)) {
    throw ApiError.badRequest("Invalid result");
  }

  const round = await InterviewRound.findById(req.params.roundId);
  if (!round) throw ApiError.notFound("Interview round not found");

  const application = await Application.findOne({ _id: round.application, company: req.user.companyId });
  if (!application) throw ApiError.notFound("Application not found");

  round.result = result;
  round.feedback = feedback;
  await round.save();

  res.json({ success: true, message: "Interview result saved", round });
});

// GET /api/hr/students?search=&branch=&minCgpa=&page=1&limit=10
const listStudentsForHr = asyncHandler(async (req, res) => {
  if (!req.user.companyId) throw ApiError.notFound("No company linked to this account");

  const { search = "", branch = "", minCgpa = "", page = 1, limit = 10 } = req.query;
  const pageNum = Math.max(1, Number(page));
  const perPage = Math.min(50, Math.max(1, Number(limit)));

  const filter = { isVerified: true };
  if (branch) filter.branch = branch;
  if (minCgpa) filter.cgpa = { $gte: Number(minCgpa) || 0 };
  if (search) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.usn = regex;
  }

  const [students, total] = await Promise.all([
    StudentProfile.find(filter)
      .populate("userId", "name email")
      .select("usn branch cgpa graduationYear profileCompletion resumePath userId")
      .sort({ cgpa: -1 })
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

module.exports = {
  getMyCompany,
  listApplicants,
  updateApplicantStatus,
  saveOffer,
  scheduleInterview,
  listInterviews,
  setInterviewResult,
  listStudentsForHr,
};