const express = require("express");
const { listStudents, exportStudents, createStudent, updateStudent, deleteStudent } = require("../controllers/adminStudentController");
const { getStats } = require("../controllers/adminStatsController");
const { listCompanies, createCompany, updateCompany, deleteCompany } = require("../controllers/adminCompanyController");
const { listDrives, createDrive, deleteDrive } = require("../controllers/adminDriveController");
const { listAnnouncements, createAnnouncement, deleteAnnouncement } = require("../controllers/adminAnnouncementController");
const { listPrograms, createProgram, deleteProgram } = require("../controllers/adminTrainingController");
const { listSessions, createSession, getSessionAttendance, markAttendance, attendanceSummary } = require("../controllers/adminAttendanceController");
const { listTests, createTest, deleteTest, getTestResults, saveResults } = require("../controllers/adminAptitudeController");
const { getReports } = require("../controllers/adminReportController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Every route in this file requires a logged-in admin
router.use(protect, authorize("admin"));

router.get("/stats", getStats);
router.get("/students", listStudents);
router.get("/students/export", exportStudents);
router.post("/students", createStudent);
router.put("/students/:id", updateStudent);
router.delete("/students/:id", deleteStudent);
router.get("/companies", listCompanies);
router.post("/companies", createCompany);
router.put("/companies/:id", updateCompany);
router.delete("/companies/:id", deleteCompany);
router.get("/drives", listDrives);
router.post("/drives", createDrive);
router.delete("/drives/:id", deleteDrive);
router.get("/announcements", listAnnouncements);
router.post("/announcements", createAnnouncement);
router.delete("/announcements/:id", deleteAnnouncement);
router.get("/training", listPrograms);
router.post("/training", createProgram);
router.delete("/training/:id", deleteProgram);
router.get("/attendance/sessions", listSessions);
router.post("/attendance/sessions", createSession);
router.get("/attendance/sessions/:id", getSessionAttendance);
router.post("/attendance/sessions/:id/mark", markAttendance);
router.get("/attendance/summary", attendanceSummary);
router.get("/aptitude/tests", listTests);
router.post("/aptitude/tests", createTest);
router.delete("/aptitude/tests/:id", deleteTest);
router.get("/aptitude/tests/:id/results", getTestResults);
router.post("/aptitude/tests/:id/results", saveResults);
router.get("/reports", getReports);

module.exports = router;