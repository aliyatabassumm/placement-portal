const express = require("express");
const {
  getMyCompany,
  listApplicants,
  updateApplicantStatus,
  saveOffer,
  scheduleInterview,
  listInterviews,
  setInterviewResult,
  listStudentsForHr,
} = require("../controllers/hrController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Every route in this file requires a logged-in HR user
router.use(protect, authorize("hr"));

router.get("/company", getMyCompany);
router.get("/applicants", listApplicants);
router.put("/applicants/:id/status", updateApplicantStatus);
router.put("/applicants/:id/offer", saveOffer);
router.post("/applicants/:id/interviews", scheduleInterview);
router.get("/applicants/:id/interviews", listInterviews);
router.put("/interviews/:roundId/result", setInterviewResult);
router.get("/students", listStudentsForHr);

module.exports = router;