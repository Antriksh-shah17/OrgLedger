import Record from "../models/Record.js";
import mongoose from "mongoose";
import { logger } from "../config/logger.js";

// ✅ 1. Summary
export const getSummary = async (userId, userRole) => {
  try {
    logger.debug("Calculating dashboard summary from records", { userId, userRole });
    
    const matchFilter = { isDeleted: false };
    
    const result = await Record.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" }
        }
      }
    ]);

    let income = 0, expense = 0;

    result.forEach(item => {
      if (item._id === "income") income = item.total;
      if (item._id === "expense") expense = item.total;
    });

    logger.info("Dashboard summary calculated successfully", {
      userId,
      totalIncome: income,
      totalExpense: expense,
      netBalance: income - expense
    });

    return {
      totalIncome: income,
      totalExpense: expense,
      netBalance: income - expense
    };
  } catch (error) {
    logger.error("Error calculating dashboard summary", { userId, error: error.message });
    throw error;
  }
};

// ✅ 2. Category-wise Breakdown
export const getCategorySummary = async (userId, userRole) => {
  try {
    logger.debug("Calculating category-wise expense breakdown", { userId, userRole });
    
    const matchFilter = { isDeleted: false, type: "expense" };
    
    const result = await Record.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" }
        }
      },
      { $sort: { total: -1 } }
    ]);

    logger.info("Category summary calculated successfully", { userId, categories: result.length });
    return result;
  } catch (error) {
    logger.error("Error calculating category summary", { userId, error: error.message });
    throw error;
  }
};

// ✅ 3. Monthly Trends
export const getMonthlyTrends = async (userId, userRole) => {
  try {
    logger.debug("Calculating monthly trends", { userId, userRole });
    
    const matchFilter = { isDeleted: false };
    
    const result = await Record.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: { $month: "$date" },
          income: {
            $sum: {
              $cond: [{ $eq: ["$type", "income"] }, "$amount", 0]
            }
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0]
            }
          }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    logger.info("Monthly trends calculated successfully", { userId, months: result.length });
    return result;
  } catch (error) {
    logger.error("Error calculating monthly trends", { userId, error: error.message });
    throw error;
  }
};

// ✅ 4. Recent Transactions
export const getRecent = async (userId, userRole) => {
  try {
    logger.debug("Fetching recent transactions", { userId, userRole });
    
    const filter = { isDeleted: false };
    
    const records = await Record.find(filter)
      .sort({ createdAt: -1 })
      .limit(5);

    logger.info("Recent transactions retrieved successfully", { userId, count: records.length });
    return records;
  } catch (error) {
    logger.error("Error fetching recent transactions", { userId, error: error.message });
    throw error;
  }
};