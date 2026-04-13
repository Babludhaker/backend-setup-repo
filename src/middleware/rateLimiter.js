const rateLimit = require("express-rate-limit");
const { AppError } = require("../utils/appError");

const createLimiter = (options) =>
  rateLimit({
    windowMs: options.windowMs || 15 * 60 * 1000,
    max: options.max || 100,
    message: options.message || "Too many requests. Please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) => {
      next(
        new AppError(
          options.message || "Too many request. Please try again later",
          429,
        ),
      );
    },
  });

// General API Rate Limit
const apiLimiter = createLimiter({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  message: "Too Many requests from this IP. Please try again in 15 minutes",
});

//Strict Limit for auth routes (prevent brute force)
const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many authentication attempts. Please try again in 15 Minutes",
});

//Strict Limit for password reset
const passwordResetLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: "Too many Password reset attempts. Please try again in 1 hour",
});

module.exports = { apiLimiter, authLimiter, passwordResetLimiter };
