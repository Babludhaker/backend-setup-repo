// ─── Load env FIRST before anything else ──────────────────────────────────
const dotenv = require("dotenv");
dotenv.config();

const fs = require("fs");
const path = require("path");

// ─── Unhandled exception/rejection guards (must be early) ─────────────────
process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION ! Shutting down...", err);
  process.exit(1);
});

process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION ! Shutting down", err);
  process.exit(1);
});

// ─── Now safe to require modules that use env vars ────────────────────────
const app = require("./app");
const connectDB = require("./config/database");
const logger = require("./utils/logger");

// ─── Ensure logs directory exists ─────────────────────────────────────────
const logsDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const PORT = process.env.PORT || 5000;

// ─── Start Server ─────────────────────────────────────────────────────────
const startServer = async () => {
  try {
    console.log("Step 1: Connecting to database...");
    await connectDB();

    const server = app.listen(PORT, () => {
      logger.info(
        `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`,
      );
      logger.info(`Health check: http://localhost:${PORT}/health`);
      logger.info(`API base URL: http://localhost:${PORT}/api/v1`);
    });

    process.on("SIGTERM", () => {
      logger.info("SIGTERM received, Shutting down gracefully");
      server.close(() => {
        logger.info("Process terminated");
      });
    });
  } catch (err) {
    logger.error("Failed to start server:", err);
    process.exit(1);
  }
};

startServer();
