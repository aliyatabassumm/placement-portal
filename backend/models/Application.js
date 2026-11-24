const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    drive: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PlacementDrive",
      required: [true, "Placement drive is required"],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudentProfile",
      required: [true, "Student is required"],
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: [true, "Company is required"],
    },
    status: {
      type: String,
      enum: [
        "Applied",
        "Under Review",
        "Shortlisted",
        "Aptitude Test",
        "Technical Interview",
        "HR Interview",
        "Selected",
        "Rejected",
        "Offer Accepted",
        "Offer Declined",
      ],
      default: "Applied",
    },
    currentRound: { type: Number, default: 0, min: 0 },
    offer: {
      ctc: { type: Number, min: 0, default: null },
      joiningDate: { type: Date, default: null },
      offerLetterDate: { type: Date, default: null },
      notes: { type: String, trim: true, default: "", maxlength: 1000 },
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedAt: { type: Date, default: Date.now },
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null,
        },
        remarks: { type: String, trim: true, default: "" },
      },
    ],
  },
  { timestamps: true }
);

// A student can apply to a drive only once
applicationSchema.index({ drive: 1, student: 1 }, { unique: true });
applicationSchema.index({ company: 1, status: 1 });
applicationSchema.index({ student: 1 });

module.exports = mongoose.model("Application", applicationSchema);