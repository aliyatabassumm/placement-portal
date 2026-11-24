const express = require("express");
const { getMyProfile, updateMyProfile } = require("../controllers/studentController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Every route in this file requires a logged-in student
router.use(protect, authorize("student"));

router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);

module.exports = router;