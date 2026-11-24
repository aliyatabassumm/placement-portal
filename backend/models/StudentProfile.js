const mongoose = require("mongoose");

const studentProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
      unique: true,
    },

    // Personal information (student can edit)
    usn: {
      type: String,
      required: [true, "USN is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    dateOfBirth: { type: Date, default: null },
    gender: {
      type: String,
      enum: ["male", "female", "other", ""],
      default: "",
    },
    phone: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "", maxlength: 300 },
    city: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    profilePhoto: { type: String, default: "" }, // file path under /uploads/photos

    // Academic information (verified fields are admin-only)
    college: { type: String, trim: true, default: "" },
    department: { type: String, trim: true, default: "" },
    branch: { type: String, trim: true, default: "" },
    currentSemester: { type: Number, min: 1, max: 10, default: 1 },
    graduationYear: { type: Number, default: null },
    cgpa: { type: Number, min: 0, max: 10, default: 0 },
    tenthPercentage: { type: Number, min: 0, max: 100, default: 0 },
    twelfthPercentage: { type: Number, min: 0, max: 100, default: 0 },
    diplomaPercentage: { type: Number, min: 0, max: 100, default: null },
    activeBacklogs: { type: Number, min: 0, default: 0 },
    isVerified: { type: Boolean, default: false },

    // Technical information (student can edit)
    programmingLanguages: { type: [String], default: [] },
    technicalSkills: { type: [String], default: [] },
    frameworks: { type: [String], default: [] },
    databaseKnowledge: { type: [String], default: [] },
    projects: [
      {
        title: { type: String, trim: true, required: true },
        description: { type: String, trim: true, default: "" },
        link: { type: String, trim: true, default: "" },
      },
    ],
    certifications: { type: [String], default: [] },
    internships: [
      {
        company: { type: String, trim: true, required: true },
        role: { type: String, trim: true, default: "" },
        duration: { type: String, trim: true, default: "" },
        description: { type: String, trim: true, default: "" },
      },
    ],

    // Professional information (student can edit)
    resumePath: { type: String, default: "" }, // file path under /uploads/resumes
    linkedinUrl: { type: String, trim: true, default: "" },
    githubUrl: { type: String, trim: true, default: "" },
    portfolioUrl: { type: String, trim: true, default: "" },
    careerInterests: { type: [String], default: [] },

    // Profile completion (calculated by the server in Phase 3)
    profileCompletion: { type: Number, min: 0, max: 100, default: 0 },
  },
  { timestamps: true }
);

studentProfileSchema.index({ branch: 1, graduationYear: 1, cgpa: -1 });

module.exports = mongoose.model("StudentProfile", studentProfileSchema);