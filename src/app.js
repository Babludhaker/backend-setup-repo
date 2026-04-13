const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const compression = require("compression");
const mongoSanitize = require("express-mongo-sanitize");
const globalErrorHandler = require("./middleware/errorHandler.js");
// const { apiLimiter } = require("./middleware/rateLimiter.js");
const { AppError } = require("./utils/appError.js");
const logger = require("./utils/logger.js");

const app = express();

// ─── Security middleware ───────────────────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || ["http://localhost:3000"], // ✅ always an array
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ─── Body parsing ──────────────────────────────────────────────────────────
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// ─── Sanitization ─────────────────────────────────────────────────────────
// app.use(mongoSanitize()); // Prevent MongoDB Injection

app.use(compression()); // Compress large responses

// ─── Logging ──────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(
    morgan("combined", {
      stream: { write: (msg) => logger.info(msg.trim()) },
    }),
  );
}

// app.use("/api", apiLimiter);

// ─── Health Check ─────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// app.use("/api/v1/auth", authRoutes);
// app.use("/api/v1/users", userRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────
app.all("/{*wildcard}", (req, res, next) => {
  // ✅ Express 5 compatible wildcard
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

// ─── Global error handler ─────────────────────────────────────────────────
app.use(globalErrorHandler);

module.exports = app;
