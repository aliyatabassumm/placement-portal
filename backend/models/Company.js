const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Company name is required"],
      unique: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    website: {
      type: String,
      trim: true,
      default: "",
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    jobDescription: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },
    package: {
      type: Number,
      min: [0, "Package cannot be negative"],
      default: 0,
    },
    eligibility: {
      minCgpa: { type: Number, min: 0, max: 10, default: 0 },
      minTenthPercentage: { type: Number, min: 0, max: 100, default: 0 },
      minTwelfthPercentage: { type: Number, min: 0, max: 100, default: 0 },
      maxActiveBacklogs: { type: Number, min: 0, default: 0 },
      allowedBranches: { type: [String], default: [] },
      allowedGraduationYears: { type: [Number], default: [] },
      requiredSkills: { type: [String], default: [] },
    },
    applicationDeadline: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);


module.exports = mongoose.model("Company", companySchema);