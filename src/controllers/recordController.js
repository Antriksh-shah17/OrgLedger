import * as recordService from "../services/recordService.js";

export const create = async (req, res) => {
  try {
    const record = await recordService.createRecord(
      req.body,
      req.user.userId
    );
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
};

export const getAll = async (req, res) => {
  try {
    const records = await recordService.getRecords(
      req.query,
      req.user
    );
    res.json(records);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res) => {
  try {
    const record = await recordService.updateRecord(
      req.params.id,
      req.body,
      req.user.userId
    );
    res.json(record);
  } catch (err) {
    next(err);
  }
};

export const remove = async (req, res) => {
  try {
    await recordService.deleteRecord(
      req.params.id,
      req.user.userId
    );
    res.json({ message: "Record deleted" });
  } catch (err) {
    next(err);
  }
};