import AuditLog from "../models/AuditLog.js";

export const logAction = async ({ action, userId, recordId, details }) => {
  try {
    await AuditLog.create({
      action,
      userId,
      recordId,
      details
    });
  } catch (err) {
    console.error("Audit log failed:", err.message);
  }
};