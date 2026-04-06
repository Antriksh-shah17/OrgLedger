import Record from "../models/Record.js";
import { logAction } from "./auditService.js";

export const createRecord = async (data, userId) => {
  const record = await Record.create({ ...data, userId });

  await logAction({
    action: "CREATE_RECORD",
    userId,
    recordId: record._id,
    details: `Created ${record.type} of ${record.amount}`
  });

  return record;
};

export const getRecords = async (query, user) => {
  const filter = {
    userId: user.userId, // 🔥 DATA OWNERSHIP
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

  const records = await Record.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Record.countDocuments(filter);

  return {
    total,
    page,
    pages: Math.ceil(total / limit),
    data: records
  };
};

export const updateRecord = async (id, data, userId) => {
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
    throw new Error("Record not found or not authorized");
  }

  await logAction({
    action: "UPDATE_RECORD",
    userId,
    recordId: id,
    details: "Record updated"
  });

  return record;
};

export const deleteRecord = async (id, userId) => {
  const record = await Record.findOneAndUpdate(
    {
      _id: id,
      userId,
      isDeleted: false
    },
    { isDeleted: true }
  );

  if (!record) {
    throw new Error("Record not found or not authorized");
  }

  await logAction({
    action: "DELETE_RECORD",
    userId,
    recordId: id,
    details: "Record deleted"
  });
};