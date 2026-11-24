const mongoose = require("mongoose");

const trainingSessionSchema = new mongoose.Schema(
  {
    program: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TrainingProgram",
      required: [true, "Training program is required"],
    },
    moduleTitle: { type: String, trim: true, default: "" },
    topic: {
      type: String,
      required: [true, "Session topic is required"],
      trim: true,
      maxlength: 200,
    },
    sessionDate: {
      type: Date,
      required: [true, "Session date is required"],
    },
    startTime: { type: String, trim: true, default: "" }, // e.g. "10:00"
    endTime: { type: String, trim: true, default: "" },   // e.g. "12:00"
    venue: { type: String, trim: true, default: "" },
    trainerName: { type: String, trim: true, default: "" },
    isCancelled: { type: Boolean, default: false },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

trainingSessionSchema.index({ program: 1, sessionDate: 1 });

module.exports = mongoose.model("TrainingSession", trainingSessionSchema);