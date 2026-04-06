import { logger } from "../config/logger.js";

export const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - start;
    const meta = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs,
      ip: req.ip
    };

    if (res.statusCode >= 500) {
      logger.error("HTTP request completed with server error", meta);
      return;
    }

    if (res.statusCode >= 400) {
      logger.warn("HTTP request completed with client error", meta);
      return;
    }

    logger.http("HTTP request completed", meta);
  });

  next();
};
