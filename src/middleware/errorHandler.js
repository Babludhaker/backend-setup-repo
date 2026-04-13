const logger = require("../utils/logger.js");

// ─── Transform specific Mongoose/JWT errors ───────────────────────────────
const handleCastError = (err) => ({
  statusCode: 400,
  message: `Invalid ${err.path}: ${err.value}`,
});

const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  return {
    statusCode: 422,
    message: Object.values(err.errors)
      .map((e) => e.message)
      .join(". "),
  };
};

const handleValidationError = (err) => ({
  statusCode: 422,
  message: Object.values(err.errors)
    .map((e) => e.message)
    .join(". "),
});

const handleJWTError = () => ({
  statusCode: 401,
  message: "Invalid token. Please log in again",
});

const handleJWTExpiredError = () => ({
  statusCode: 401,
  message: "Token expired. Please log in again ",
});

// ─── Dev vs Production responses ─────────────────────────────────────────
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    res
      .status(err.statusCode)
      .json({ status: err.status, message: err.message });
  } else {
    logger.error("UNEXPECTED ERROR", err);
    res.status(500).json({
      status: "error",
      message: "Something Went Wrong. Please try again later..",
    });
  }
};

// ─── Global error handler ─────────────────────────────────────────────────
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  logger.error(
    `${err.statusCode} - ${err.message} - ${req.originalUrl} - ${req.ip}`,
  );

  if (process.env.NODE_ENV === "development") {
    return sendErrorDev(err, res);
  }

  let error = {
    ...err,
    message: err.message,
    isOperational: err.isOperational,
  };

  if (err.name === "CastError") Object.assign(error, handleCastError(err));
  if (err.code === 11000) Object.assign(error, handleDuplicateKeyError(err));
  if (err.name === "ValidationError")
    Object.assign(error, handleValidationError(err));
  if (err.name === "JsonWebTokenError")
    Object.assign(error, handleJWTError(err));
  if (err.name === "TokenExpiredError")
    Object.assign(error, handleJWTExpiredError(err));

  sendErrorProd({ ...error, isOperational: true }, res);
};

module.exports = globalErrorHandler;
