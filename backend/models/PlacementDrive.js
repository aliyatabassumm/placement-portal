const mongoose = require("mongoose");

const placementDriveSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: [true, "Company is required"],
    },
    title: {
      type: String,
      required: [true, "Drive title is required"],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    driveDate: { type: Date, default: null },
    applicationDeadline: {
      type: Date,
      required: [true, "Application deadline is required"],
    },
    venue: { type: String, trim: true, default: "" },
    packageOffered: { type: Number, min: 0, default: 0 },
    status: {
      type: String,
      enum: ["upcoming", "open", "closed", "completed"],
      default: "upcoming",
    },
    isActive: { type: Boolean, default: true },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

placementDriveSchema.index({ company: 1, status: 1 });

module.exports = mongoose.model("PlacementDrive", placementDriveSchema);