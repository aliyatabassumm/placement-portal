const bcrypt = require("bcryptjs");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { COOKIE_NAMES, ALL_COOKIE_NAMES, cookieNameFor, signToken, cookieOptions } = require("../utils/token");
const { User } = require("../models");

const sendTokenResponse = (res, user, statusCode = 200, rememberMe = false) => {
  const token = signToken({ id: user._id, role: user.role });
  const options = {
    ...cookieOptions(),
    maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000,
  };
  res.cookie(cookieNameFor(user.role), token, options);
  res.status(statusCode).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
    },
  });
};

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password, portal, rememberMe } = req.body;

  if (!email || !password || !portal) {
    throw ApiError.badRequest("Email, password and portal are required");
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

  const isMatch = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !isMatch) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  if (!user.isActive) {
    throw ApiError.forbidden("This account has been disabled");
  }

  if (user.role !== portal) {
    throw ApiError.forbidden(`This account cannot log in through the ${portal} portal`);
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(res, user, 200, Boolean(rememberMe));
});

// POST /api/auth/logout
// Clears only the cookie of the portal the user is logged out from
const logout = asyncHandler(async (req, res) => {
  const portal = req.headers["x-portal"];
  if (portal && COOKIE_NAMES[portal]) {
    res.clearCookie(COOKIE_NAMES[portal], { httpOnly: true, sameSite: "lax" });
  } else {
    ALL_COOKIE_NAMES.forEach((name) => res.clearCookie(name, { httpOnly: true, sameSite: "lax" }));
  }
  res.json({ success: true, message: "Logged out" });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      companyId: req.user.companyId,
    },
  });
});

// PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw ApiError.badRequest("Current and new password are required");
  }
  if (newPassword.length < 8) {
    throw ApiError.badRequest("New password must be at least 8 characters");
  }

  const user = await User.findById(req.user._id).select("+password");
  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw ApiError.unauthorized("Current password is incorrect");
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: "Password changed successfully" });
});

module.exports = { login, logout, getMe, changePassword, sendTokenResponse };