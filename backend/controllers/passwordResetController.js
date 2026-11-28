const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { User } = require("../models");

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

// POST /api/auth/forgot-password
// Body: { email, portal }
// Demo mode: the reset link is returned in the response, since no email is sent
const requestReset = asyncHandler(async (req, res) => {
  const { email, portal } = req.body;
  if (!email) throw ApiError.badRequest("Email is required");

  const user = await User.findOne({ email: String(email).toLowerCase().trim(), role: portal });
  if (!user) {
    // Same reply whether or not the account exists
    return res.json({ success: true, message: "If the account exists, a reset link has been created." });
  }

  const token = crypto.randomBytes(32).toString("hex");
  user.passwordResetTokenHash = hashToken(token);
  user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  res.json({
    success: true,
    message: "Reset link created (demo mode, no email is sent).",
    resetPath: `/${portal}/reset-password/${token}`,
  });
});

// POST /api/auth/reset-password
// Body: { token, newPassword }
const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) throw ApiError.badRequest("Token and new password are required");
  if (String(newPassword).length < 8) throw ApiError.badRequest("New password must be at least 8 characters");

  const user = await User.findOne({
    passwordResetTokenHash: hashToken(token),
    passwordResetExpires: { $gt: new Date() },
  }).select("+passwordResetTokenHash +passwordResetExpires");

  if (!user) throw ApiError.badRequest("This reset link is invalid or has expired");

  user.password = await bcrypt.hash(newPassword, 10);
  user.passwordResetTokenHash = null;
  user.passwordResetExpires = null;
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: "Password reset. You can now log in." });
});

module.exports = { requestReset, resetPassword };