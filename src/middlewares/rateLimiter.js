import rateLimit from "express-rate-limit";
import { logger } from "../config/logger.js";

// General limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests per IP
  message: {
    message: "Too many requests, please try again later"
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn("Rate limit exceeded", {
      ip: req.ip,
      method: req.method,
      url: req.originalUrl
    });
    res.status(429).json({
      message: "Too many requests, please try again later"
    });
  }
});

// Strict limiter (for login)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50, // only 5 login attempts
  message: {
    message: "Too many login attempts, try again later"
  },
  handler: (req, res) => {
    logger.warn("Authentication rate limit exceeded", {
      ip: req.ip,
      email: req.body?.email,
      method: req.method
    });
    res.status(429).json({
      message: "Too many login attempts, try again later"
    });
  }
});