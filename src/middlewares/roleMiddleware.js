import { logger } from "../config/logger.js";

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      logger.warn("Authorization failed: insufficient role", {
        userRole: req.user.role,
        allowedRoles: roles,
        method: req.method,
        url: req.originalUrl
      });
      return res.status(403).json({ message: "Access denied" });
    }

    logger.debug("Authorization successful", {
      userRole: req.user.role,
      method: req.method,
      url: req.originalUrl
    });
    next();
  };
};
