
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import authMiddleware from "./middleware/authMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import prisma from "./config/prisma.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim());

app.use(helmet());

app.use(
  cors({
    origin: allowedOrigins,
  })
);

app.use(express.json({ limit: "10kb" }));

app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);

// Welcome route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to PennyWise API!",
    status: "Server is running successfully",
  });
});

// Test API route
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "React successfully connected to PennyWise backend!",
    application: "PennyWise",
    version: "1.0.0",
  });
});

// Protected test route
app.get("/api/protected", authMiddleware, (req, res) => {
  res.json({
    success: true,
    message: "Welcome! You are authenticated.",
    userId: req.user.userId,
  });
});


// Database connection test (development only)
if (process.env.NODE_ENV !== "production") {
  app.get("/api/db-test", async (req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;

      res.json({
        success: true,
        message: "PennyWise database connected successfully!",
      });
    } catch (error) {
      console.error("Database connection error:", error);

      res.status(500).json({
        success: false,
        message: "Database connection failed",
      });
    }
  });
}

app.listen(PORT, () => {
  console.log(`PennyWise server running on port ${PORT}`);
});
