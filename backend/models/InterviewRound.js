const mongoose = require("mongoose");

const interviewRoundSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: [true, "Application is required"],
    },
    roundType: {
      type: String,
      enum: ["Aptitude Test", "Technical Interview", "HR Interview"],
      required: [true, "Round type is required"],
    },
    roundNumber: {
      type: Number,
      required: [true, "Round number is required"],
      min: 1,
    },
    scheduledAt: { type: Date, default: null },
    venue: { type: String, trim: true, default: "" },
    result: {
      type: String,
      enum: ["pending", "passed", "failed", "absent"],
      default: "pending",
    },
    feedback: { type: String, trim: true, default: "", maxlength: 2000 },
    conductedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

interviewRoundSchema.index({ application: 1, roundNumber: 1 }, { unique: true });

module.exports = mongoose.model("InterviewRound", interviewRoundSchema);