import Record from "../models/Record.js";

// ✅ 1. Summary
export const getSummary = async () => {
  const result = await Record.aggregate([
    { $match: { isDeleted: false } },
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

  return {
    totalIncome: income,
    totalExpense: expense,
    netBalance: income - expense
  };
};

// ✅ 2. Category-wise Breakdown
export const getCategorySummary = async () => {
  return await Record.aggregate([
    { $match: { isDeleted: false, type: "expense" } },
    {
      $group: {
        _id: "$category",
        total: { $sum: "$amount" }
      }
    },
    { $sort: { total: -1 } }
  ]);
};

// ✅ 3. Monthly Trends
export const getMonthlyTrends = async () => {
  return await Record.aggregate([
    { $match: { isDeleted: false } },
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
};

// ✅ 4. Recent Transactions
export const getRecent = async () => {
  return await Record.find({ isDeleted: false })
    .sort({ createdAt: -1 })
    .limit(5);
};