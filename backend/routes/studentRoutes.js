const express = require("express");
const { getMyProfile, updateMyProfile } = require("../controllers/studentController");
const { uploadPhoto, uploadResume } = require("../controllers/studentUploadController");
const { listOpenDrives, applyToDrive } = require("../controllers/studentApplyController");
const { getSummary } = require("../controllers/studentSummaryController");
const { photoUpload, resumeUpload } = require("../utils/upload");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Every route in this file requires a logged-in student
router.use(protect, authorize("student"));

router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);
router.post("/profile/photo", photoUpload, uploadPhoto);
router.post("/profile/resume", resumeUpload, uploadResume);
router.get("/drives", listOpenDrives);
router.post("/drives/:id/apply", applyToDrive);
router.get("/summary", getSummary);

module.exports = router;