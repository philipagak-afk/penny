import express from "express";

import {
  createBudget,
  getBudgets,
  updateBudget,
  deleteBudget,
} from "../controllers/budgetController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all budget routes
router.use(authMiddleware);

// Create a budget
router.post("/", createBudget);

// Get all budgets
router.get("/", getBudgets);

// Update a budget
router.put("/:id", updateBudget);

// Delete a budget
router.delete("/:id", deleteBudget);

export default router;