const express = require("express");
const { login, logout, getMe, changePassword } = require("../controllers/authController");
const { requestReset, resetPassword } = require("../controllers/passwordResetController");
const { protect } = require("../middleware/auth");
const { loginLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", protect, getMe);
router.put("/change-password", protect, changePassword);
router.post("/forgot-password", requestReset);
router.post("/reset-password", resetPassword);

module.exports = router;