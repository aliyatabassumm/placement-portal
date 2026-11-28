const jwt = require("jsonwebtoken");

// One cookie per portal, so logging into one portal does not log out the others
const COOKIE_NAMES = {
  student: "token_student",
  admin: "token_admin",
  hr: "token_hr",
};
const ALL_COOKIE_NAMES = Object.values(COOKIE_NAMES);

const cookieNameFor = (role) => COOKIE_NAMES[role];

const signToken = (payload) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing. Check backend/.env");
  }
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 24 * 60 * 60 * 1000,
});

module.exports = {
  COOKIE_NAMES,
  ALL_COOKIE_NAMES,
  cookieNameFor,
  signToken,
  verifyToken,
  cookieOptions,
};