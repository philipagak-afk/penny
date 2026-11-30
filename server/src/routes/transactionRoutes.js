
import express from "express";

import {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
} from "../controllers/transactionController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all transaction routes
router.use(authMiddleware);

// Create a transaction
router.post("/", createTransaction);

// Get all transactions
router.get("/", getTransactions);

// Update a transaction
router.put("/:id", updateTransaction);

// Delete a transaction
router.delete("/:id", deleteTransaction);

export default router;
