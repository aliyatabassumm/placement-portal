const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { COOKIE_NAMES, ALL_COOKIE_NAMES, verifyToken } = require("../utils/token");
const { User } = require("../models");

// Uses the cookie for the portal the page belongs to (sent in X-Portal)
const protect = asyncHandler(async (req, res, next) => {
  const portal = req.headers["x-portal"];
  const names = portal && COOKIE_NAMES[portal] ? [COOKIE_NAMES[portal]] : ALL_COOKIE_NAMES;
  const token = names.map((name) => req.cookies?.[name]).find(Boolean);
  if (!token) {
    throw ApiError.unauthorized();
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    throw ApiError.unauthorized("Session expired or invalid. Please log in again.");
  }

  const user = await User.findById(decoded.id).select("-password");
  if (!user || !user.isActive) {
    throw ApiError.unauthorized("Account not found or disabled");
  }

  req.user = user;
  next();
});

// Usage: authorize("admin") or authorize("student", "hr")
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(ApiError.forbidden());
  }
  next();
};

module.exports = { protect, authorize };