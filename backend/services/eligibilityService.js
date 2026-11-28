// Compares one student's verified profile with one company's eligibility rules.
// Returns { eligible: true, reasons: [] } or { eligible: false, reasons: [...] }
const checkEligibility = (profile, company) => {
  const rules = company.eligibility || {};
  const reasons = [];

  if (!profile.isVerified) {
    reasons.push("Your academic profile has not been verified yet");
  }

  if (rules.minCgpa && profile.cgpa < rules.minCgpa) {
    reasons.push(`Minimum CGPA is ${rules.minCgpa}, your CGPA is ${profile.cgpa}`);
  }

  if (rules.minTenthPercentage && profile.tenthPercentage < rules.minTenthPercentage) {
    reasons.push(`Minimum 10th percentage is ${rules.minTenthPercentage}%, yours is ${profile.tenthPercentage}%`);
  }

  if (rules.minTwelfthPercentage && profile.twelfthPercentage < rules.minTwelfthPercentage) {
    reasons.push(`Minimum 12th percentage is ${rules.minTwelfthPercentage}%, yours is ${profile.twelfthPercentage}%`);
  }

  if (
    rules.maxActiveBacklogs !== undefined &&
    rules.maxActiveBacklogs !== null &&
    profile.activeBacklogs > rules.maxActiveBacklogs
  ) {
    reasons.push(`Maximum active backlogs allowed is ${rules.maxActiveBacklogs}, you have ${profile.activeBacklogs}`);
  }

  if (rules.allowedBranches && rules.allowedBranches.length > 0) {
    if (!rules.allowedBranches.includes(profile.branch)) {
      reasons.push(`Eligible branches are ${rules.allowedBranches.join(", ")}, your branch is ${profile.branch || "not set"}`);
    }
  }

  if (rules.allowedGraduationYears && rules.allowedGraduationYears.length > 0) {
    if (!rules.allowedGraduationYears.includes(profile.graduationYear)) {
      reasons.push(`Eligible graduation years are ${rules.allowedGraduationYears.join(", ")}, yours is ${profile.graduationYear}`);
    }
  }

  if (rules.requiredSkills && rules.requiredSkills.length > 0) {
    const have = [
      ...(profile.programmingLanguages || []),
      ...(profile.technicalSkills || []),
      ...(profile.frameworks || []),
      ...(profile.databaseKnowledge || []),
    ].map((s) => s.toLowerCase());
    const missing = rules.requiredSkills.filter((s) => !have.includes(s.toLowerCase()));
    if (missing.length > 0) {
      reasons.push(`Missing required skills: ${missing.join(", ")}`);
    }
  }

  return { eligible: reasons.length === 0, reasons };
};

module.exports = { checkEligibility };