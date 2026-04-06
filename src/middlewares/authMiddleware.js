import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { logger } from "../config/logger.js";

export const auth = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    logger.warn("Authentication failed: No token provided", {
      ip: req.ip,
      path: req.path
    });
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    logger.debug("Token verified successfully", { userId: decoded.userId });

    const user = await User.findById(decoded.userId);

    if (!user) {
      logger.warn("Authentication failed: User not found", {
        userId: decoded.userId
      });
      return res.status(401).json({ message: "User not found" });
    }

    // 🔥 ACCOUNT STATUS CHECK
    if (user.status === "inactive") {
      logger.warn("Authentication failed: Inactive account", {
        userId: user._id,
        email: user.email
      });
      return res.status(403).json({
        message: "Account is inactive. Contact admin."
      });
    }

    // attach fresh user
    req.user = {
      userId: user._id,
      role: user.role,
      status: user.status
    };

    logger.debug("User authenticated successfully", { userId: user._id, role: user.role });
    next();
  } catch (err) {
    logger.error("Token verification failed", {
      error: err.message,
      ip: req.ip
    });
    return res.status(401).json({ message: "Invalid token" });
  }
};