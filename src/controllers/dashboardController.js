import * as dashboardService from "../services/dashboardService.js";

export const summary = async (req, res) => {
  try {
    const data = await dashboardService.getSummary();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const category = async (req, res) => {
  try {
    const data = await dashboardService.getCategorySummary();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const trends = async (req, res) => {
  try {
    const data = await dashboardService.getMonthlyTrends();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const recent = async (req, res) => {
  try {
    const data = await dashboardService.getRecent();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};