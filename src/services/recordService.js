import Record from "../models/Record.js";
import FinancialAudit from "../models/FinancialAudit.js";
import { logAction } from "./auditService.js";
import { logger } from "../config/logger.js";
import inputSanitizer from "../utils/inputSanitizer.js";

export const createRecord = async (data, userId, ipAddress = '', userAgent = '') => {
  try {
    logger.debug("Creating record in database", { userId, type: data.type });

    // Sanitize input data
    const sanitizedData = inputSanitizer.sanitizeRecordData(data);

    const record = await Record.create({ ...sanitizedData, userId });

    const auditEntry = await FinancialAudit.create({
      transactionId: `TXN-${Date.now()}-${record._id}`,
      userId,
      operation: "CREATE",
      recordData: {
        recordId: record._id,
        amount: record.amount,
        type: record.type,
        category: record.category,
        date: record.date,
        notes: record.notes
      },
      timestamp: new Date(),
      ipAddress,
      userAgent,
      sessionId: '' // Will be filled by controller
    });

    // Generate hash for immutability after creation
    const crypto = await import('crypto');
    const recordString = JSON.stringify({
      transactionId: auditEntry.transactionId,
      userId: auditEntry.userId.toString(),
      operation: auditEntry.operation,
      recordData: auditEntry.recordData,
      timestamp: auditEntry.timestamp,
      ipAddress: auditEntry.ipAddress
    });

    // Get the last audit record for chaining
    const lastAudit = await FinancialAudit.findOne({}, {}, { sort: { 'createdAt': -1 } });

    auditEntry.hash = crypto.default.createHash('sha256').update(recordString).digest('hex');
    auditEntry.previousHash = lastAudit ? lastAudit.hash : null;

    // Check for suspicious activity on the created document
    if (auditEntry.isSuspicious()) {
      auditEntry.complianceFlags.manualReview = true;
      logger.warn("Suspicious transaction detected", {
        transactionId: auditEntry.transactionId,
        userId,
        amount: record.amount
      });
    }

    await auditEntry.save();

    logger.debug("Logging audit action for record creation", { recordId: record._id, userId });
    await logAction({
      action: "CREATE_RECORD",
      userId,
      recordId: record._id,
      details: `Created ${record.type} of ${record.amount}`
    });

    logger.info("Record created successfully", { recordId: record._id, userId, transactionId: auditEntry.transactionId });
    return record;
  } catch (error) {
    logger.error("Error creating record", { userId, error: error.message });
    throw error;
  }
};

export const getRecords = async (query, user) => {
  try {
    logger.debug("Constructing filter for records query", { userId: user.userId, userRole: user.role, query, sortBy: query.sortBy, sortOrder: query.sortOrder });
    
    const filter = {
      isDeleted: false
    };

    // 🔍 Filtering
    if (query.type) filter.type = query.type;
    if (query.category) filter.category = query.category;

    if (query.startDate && query.endDate) {
      filter.date = {
        $gte: new Date(query.startDate),
        $lte: new Date(query.endDate)
      };
    }

    // 🔍 Search
    if (query.search) {
      filter.$or = [
        { category: { $regex: query.search, $options: "i" } },
        { notes: { $regex: query.search, $options: "i" } }
      ];
    }

    // 📄 Pagination
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 5;
    const skip = (page - 1) * limit;

    // 📊 Sorting
    const sortBy = query.sortBy || "createdAt";
    const sortOrder = query.sortOrder === "asc" ? 1 : -1;
    const sortObj = { [sortBy]: sortOrder };

    // Validate sortBy to prevent injection
    const validSortFields = ["date", "amount", "type", "category", "createdAt"];
    const validSort = validSortFields.includes(sortBy) ? sortObj : { createdAt: -1 };

    logger.debug("Fetching records from database", { userId: user.userId, page, limit, sortBy, sortOrder });
    
    // Populate user info for analysts and admins
    let recordQuery = Record.find(filter).sort(validSort).skip(skip).limit(limit);
    
    if (user.role === "admin" || user.role === "analyst") {
      recordQuery = recordQuery.populate('userId', 'name email');
    }
    
    const records = await recordQuery;
    
    // Transform records to include userName for frontend
    const transformedRecords = records.map(record => {
      const recordObj = record.toObject();
      if (record.userId && typeof record.userId === 'object') {
        recordObj.userName = record.userId.name || record.userId.email;
      }
      return recordObj;
    });

    const total = await Record.countDocuments(filter);

    logger.info("Records retrieved successfully", { userId: user.userId, total, count: records.length });
    return {
      total,
      page,
      pages: Math.ceil(total / limit),
      data: transformedRecords
    };
  } catch (error) {
    logger.error("Error fetching records", { userId: user.userId, error: error.message });
    throw error;
  }
};

export const updateRecord = async (id, data, userId) => {
  try {
    logger.debug("Updating record in database", { recordId: id, userId });
    const record = await Record.findOneAndUpdate(
      {
        _id: id,
        userId,
        isDeleted: false
      },
      data,
      { new: true }
    );

    if (!record) {
      logger.warn("Update failed: Record not found or not authorized", { recordId: id, userId });
      throw new Error("Record not found or not authorized");
    }

    logger.debug("Logging audit action for record update", { recordId: id, userId });
    await logAction({
      action: "UPDATE_RECORD",
      userId,
      recordId: id,
      details: "Record updated"
    });

    logger.info("Record updated successfully", { recordId: id, userId });
    return record;
  } catch (error) {
    logger.error("Error updating record", { recordId: id, userId, error: error.message });
    throw error;
  }
};

export const deleteRecord = async (id, userId) => {
  try {
    logger.debug("Deleting record in database", { recordId: id, userId });
    const record = await Record.findOneAndUpdate(
      {
        _id: id,
        userId,
        isDeleted: false
      },
      { isDeleted: true }
    );

    if (!record) {
      logger.warn("Delete failed: Record not found or not authorized", { recordId: id, userId });
      throw new Error("Record not found or not authorized");
    }

    logger.debug("Logging audit action for record deletion", { recordId: id, userId });
    await logAction({
      action: "DELETE_RECORD",
      userId,
      recordId: id,
      details: "Record deleted"
    });

    logger.info("Record deleted successfully", { recordId: id, userId });
  } catch (error) {
    logger.error("Error deleting record", { recordId: id, userId, error: error.message });
    throw error;
  }
};
