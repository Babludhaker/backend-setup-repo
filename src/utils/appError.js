//custom Error Class With Status Code Support

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "Fail" : "Error";
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Wraps Async route handlers to catch errors without try/catch
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Standard API response helpers
const sendSuccess = (res, data, statusCode = 200, message = "Success") => {
  res.status(statusCode).json({
    status: "success",
    message,
    data,
  });
};

const sendError = (res, message, statusCode = 500) => {
  res.status(statusCode).json({
    status: "error",
    message,
  });
};

module.exports = { AppError, catchAsync, sendSuccess, sendError };
