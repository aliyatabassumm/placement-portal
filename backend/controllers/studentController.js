const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { StudentProfile } = require("../models");

// Fields a student is allowed to change on their own profile
const EDITABLE_FIELDS = [
  "dateOfBirth", "gender", "phone", "address", "city", "state",
  "college", "department", "branch", "currentSemester", "graduationYear",
  "programmingLanguages", "technicalSkills", "frameworks", "databaseKnowledge",
  "projects", "certifications", "internships",
  "linkedinUrl", "githubUrl", "portfolioUrl", "careerInterests",
];

// Fields counted when calculating profile completion
const COMPLETION_FIELDS = [
  "dateOfBirth", "gender", "phone", "address", "city", "state",
  "college", "department", "branch", "graduationYear",
  "programmingLanguages", "technicalSkills", "projects",
  "linkedinUrl", "githubUrl", "resumePath", "profilePhoto",
  "cgpa", "tenthPercentage", "twelfthPercentage",
];

const isFilled = (value) => {
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "number") return value > 0;
  if (value instanceof Date) return true;
  return value !== null && value !== undefined && String(value).trim() !== "";
};

const calculateCompletion = (profile) => {
  const filled = COMPLETION_FIELDS.filter((field) => isFilled(profile[field])).length;
  return Math.round((filled / COMPLETION_FIELDS.length) * 100);
};

// GET /api/student/profile
const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) {
    throw ApiError.notFound("Student profile not found");
  }

  const completion = calculateCompletion(profile);
  if (profile.profileCompletion !== completion) {
    await StudentProfile.updateOne({ _id: profile._id }, { profileCompletion: completion });
    profile.profileCompletion = completion;
  }

  res.json({ success: true, profile });
});

// PUT /api/student/profile
const updateMyProfile = asyncHandler(async (req, res) => {
  const updates = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw ApiError.badRequest("No editable fields were provided");
  }

  // The profile is always found by the logged-in user's ID, never by an ID from the request
  const profile = await StudentProfile.findOne({ userId: req.user._id });
  if (!profile) {
    throw ApiError.notFound("Student profile not found");
  }

  Object.assign(profile, updates);
  profile.profileCompletion = calculateCompletion(profile);
  await profile.save();

  res.json({ success: true, message: "Profile updated", profile });
});

module.exports = { getMyProfile, updateMyProfile, calculateCompletion };