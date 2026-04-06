import express from "express";
import * as dashboardController from "../controllers/dashboardController.js";
import { auth } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/roleMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard analytics APIs
 */

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get total income, expense, and balance
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Summary data
 */
router.get(
  "/summary",
  auth,
  authorize("admin", "analyst"),
  dashboardController.summary
);

/**
 * @swagger
 * /api/dashboard/category:
 *   get:
 *     summary: Get category-wise expense breakdown
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category-wise totals
 */
router.get(
  "/category",
  auth,
  authorize("admin", "analyst"),
  dashboardController.category
);

/**
 * @swagger
 * /api/dashboard/trends:
 *   get:
 *     summary: Get monthly trends (income vs expense)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monthly trends data
 */
router.get(
  "/trends",
  auth,
  authorize("admin", "analyst"),
  dashboardController.trends
);

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     summary: Get recent transactions
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of recent records
 */
router.get(
  "/recent",
  auth,
  authorize("admin", "analyst"),
  dashboardController.recent
);

export default router;