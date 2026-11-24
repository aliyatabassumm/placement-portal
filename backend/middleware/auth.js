const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { COOKIE_NAME, verifyToken } = require("../utils/token");
const { User } = require("../models");

const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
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