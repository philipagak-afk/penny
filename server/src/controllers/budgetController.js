import prisma from "../config/prisma.js";

// Create a budget
export const createBudget = async (req, res) => {
  try {
    const { amount, category, month, year } = req.body;

    if (!amount || !category || !month || !year) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    if (Number(amount) <= 0) {
      return res.status(400).json({
        message: "Budget amount must be greater than zero",
      });
    }

    const budget = await prisma.budget.create({
      data: {
        amount: Number(amount),
        category,
        month: Number(month),
        year: Number(year),
        userId: req.user.userId,
      },
    });

    return res.status(201).json({
      message: "Budget created successfully",
      budget,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "A budget for this category and month already exists",
      });
    }

    console.error("Create budget error:", error);

    return res.status(500).json({
      message: "Failed to create budget",
    });
  }
};

// Get all budgets for the logged-in user
export const getBudgets = async (req, res) => {
  try {
    const budgets = await prisma.budget.findMany({
      where: {
        userId: req.user.userId,
      },
      orderBy: [
        { year: "desc" },
        { month: "desc" },
      ],
    });

    return res.status(200).json({
      budgets,
    });
  } catch (error) {
    console.error("Get budgets error:", error);

    return res.status(500).json({
      message: "Failed to fetch budgets",
    });
  }
};