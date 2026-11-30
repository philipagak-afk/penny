
import express from "express";

import {
  createTransaction,
  getTransactions,
} from "../controllers/transactionController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All transaction routes require authentication
router.use(authMiddleware);

// Create a transaction
router.post("/", createTransaction);

// Get all transactions
router.get("/", getTransactions);

export default router;
