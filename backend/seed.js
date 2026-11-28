require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { User, Company, StudentProfile } = require("./models");

const run = async () => {
  try {
    await connectDB();

    await User.deleteMany({ email: { $in: ["admin@test.com", "student@test.com", "hr@test.com"] } });
    await Company.deleteMany({ name: "ABC Technologies" });
    await StudentProfile.deleteMany({ usn: "1RV21CS001" });

    const company = await Company.create({
      name: "ABC Technologies",
      description: "Sample company for testing",
      location: "Bengaluru",
      package: 6,
      eligibility: {
        minCgpa: 7,
        minTenthPercentage: 60,
        minTwelfthPercentage: 60,
        maxActiveBacklogs: 0,
        allowedBranches: ["CSE", "ISE", "ECE"],
        allowedGraduationYears: [2027],
        requiredSkills: [],
      },
    });

    const hash = await bcrypt.hash("Password@123", 10);

    await User.create({
      name: "Placement Admin",
      email: "admin@test.com",
      password: hash,
      role: "admin",
    });

    const student = await User.create({
      name: "Test Student",
      email: "student@test.com",
      password: hash,
      role: "student",
    });

    await StudentProfile.create({
      userId: student._id,
      usn: "1RV21CS001",
      college: "Sample College",
      department: "Engineering",
      branch: "CSE",
      currentSemester: 6,
      graduationYear: 2027,
      cgpa: 8.1,
      tenthPercentage: 85,
      twelfthPercentage: 78,
      activeBacklogs: 0,
      isVerified: true,
    });

    await User.create({
      name: "ABC Recruiter",
      email: "hr@test.com",
      password: hash,
      role: "hr",
      companyId: company._id,
    });

    console.log("Seed complete. Sample accounts:");
    console.log("  admin@test.com   / Password@123  (admin)");
    console.log("  student@test.com / Password@123  (student)");
    console.log("  hr@test.com      / Password@123  (hr)");
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();