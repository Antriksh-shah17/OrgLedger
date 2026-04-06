import * as dashboardService from "../services/dashboardService.js";
import { logger } from "../config/logger.js";

export const summary = async (req, res, next) => {
  try {
    logger.debug("Dashboard summary request", { userId: req.user?.userId });
    const data = await dashboardService.getSummary(req.user?.userId, req.user?.role);
    logger.info("Dashboard summary fetched successfully", { userId: req.user?.userId });
    res.json(data);
  } catch (err) {
    logger.error("Dashboard summary failed", { userId: req.user?.userId, error: err.message });
    next(err);
  }
};

export const category = async (req, res, next) => {
  try {
    logger.debug("Dashboard category request", { userId: req.user?.userId });
    const data = await dashboardService.getCategorySummary(req.user?.userId, req.user?.role);
    logger.info("Dashboard category fetched successfully", { userId: req.user?.userId });
    res.json(data);
  } catch (err) {
    logger.error("Dashboard category failed", { userId: req.user?.userId, error: err.message });
    next(err);
  }
};

export const trends = async (req, res, next) => {
  try {
    logger.debug("Dashboard trends request", { userId: req.user?.userId });
    const data = await dashboardService.getMonthlyTrends(req.user?.userId, req.user?.role);
    logger.info("Dashboard trends fetched successfully", { userId: req.user?.userId });
    res.json(data);
  } catch (err) {
    logger.error("Dashboard trends failed", { userId: req.user?.userId, error: err.message });
    next(err);
  }
};

export const recent = async (req, res, next) => {
  try {
    logger.debug("Dashboard recent request", { userId: req.user?.userId });
    const data = await dashboardService.getRecent(req.user?.userId, req.user?.role);
    logger.info("Dashboard recent fetched successfully", { userId: req.user?.userId });
    res.json(data);
  } catch (err) {
    logger.error("Dashboard recent failed", { userId: req.user?.userId, error: err.message });
    next(err);
  }
};
