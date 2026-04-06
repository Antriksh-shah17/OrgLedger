import AuditLog from "../models/AuditLog.js";
import { logger } from "../config/logger.js";

export const logAction = async ({ action, userId, recordId, details }) => {
  try {
    logger.debug("Creating audit log entry", { action, userId, recordId });
    await AuditLog.create({
      action,
      userId,
      recordId,
      details
    });
    logger.info("Audit action recorded successfully", { action, userId, recordId, details });
  } catch (err) {
    logger.error("Audit log creation failed", {
      action,
      userId,
      recordId,
      error: err.message
    });
  }
};
