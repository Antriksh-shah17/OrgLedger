import { logger } from "../config/logger.js";

export const errorHandler = (err, req, res, next) => {
  logger.error("Unhandled request error", {
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl
  });

  res.status(err.status || 500).json({
    message: err.message || "Server Error"
  });
};
