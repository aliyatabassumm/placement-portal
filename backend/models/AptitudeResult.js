const mongoose = require("mongoose");

const aptitudeResultSchema = new mongoose.Schema(
  {
    test: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AptitudeTest",
      required: [true, "Aptitude test is required"],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProfile",
      required: [true, "Student is required"],
    },
    marksObtained: {
      type: Number,
      required: [true, "Marks obtained are required"],
      min: [0, "Marks cannot be negative"],
    },
    percentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

aptitudeResultSchema.index({ test: 1, student: 1 }, { unique: true });

module.exports = mongoose.model("AptitudeResult", aptitudeResultSchema);