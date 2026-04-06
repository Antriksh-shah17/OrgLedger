import * as recordService from "../services/recordService.js";
import { logger } from "../config/logger.js";

export const create = async (req, res, next) => {
  try {
    const record = await recordService.createRecord(
      req.body,
      req.user.userId,
      req.ip,
      req.get('User-Agent')
    );
    logger.info("Record created", {
      recordId: record._id,
      userId: req.user.userId,
      transactionId: `TXN-${Date.now()}-${record._id}`
    });
    res.status(201).json(record);
  } catch (err) {
    logger.warn("Record creation failed", {
      userId: req.user?.userId,
      message: err.message
    });
    next(err);
  }
};

export const getAll = async (req, res, next) => {
  try {
    const records = await recordService.getRecords(
      req.query,
      req.user
    );
    logger.debug("Records fetched", {
      userId: req.user.userId,
      count: records.data.length
    });
    res.json(records);
  } catch (err) {
    logger.warn("Fetching records failed", {
      userId: req.user?.userId,
      message: err.message
    });
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const record = await recordService.updateRecord(
      req.params.id,
      req.body,
      req.user.userId
    );
    logger.info("Record updated", {
      recordId: req.params.id,
      userId: req.user.userId
    });
    res.json(record);
  } catch (err) {
    logger.warn("Record update failed", {
      recordId: req.params.id,
      userId: req.user?.userId,
      message: err.message
    });
    next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    await recordService.deleteRecord(
      req.params.id,
      req.user.userId
    );
    logger.info("Record deleted", {
      recordId: req.params.id,
      userId: req.user.userId
    });
    res.json({ message: "Record deleted" });
  } catch (err) {
    logger.warn("Record delete failed", {
      recordId: req.params.id,
      userId: req.user?.userId,
      message: err.message
    });
    next(err);
  }
};
