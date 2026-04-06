import { logger } from "../config/logger.js";

export const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);

    if (error) {
      logger.warn("Validation failed", {
        method: req.method,
        url: req.originalUrl,
        message: error.details[0].message
      });
      return res.status(400).json({
        message: error.details[0].message
      });
    }

    next();
  };
};
