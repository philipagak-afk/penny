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

// Update a budget
export const updateBudget = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, category, month, year } = req.body;

    const budgetId = Number(id);

    if (!Number.isInteger(budgetId) || budgetId <= 0) {
      return res.status(400).json({
        message: "Invalid budget ID",
      });
    }

    const existingBudget = await prisma.budget.findFirst({
      where: {
        id: budgetId,
        userId: req.user.userId,
      },
    });

    if (!existingBudget) {
      return res.status(404).json({
        message: "Budget not found",
      });
    }

    if (
      amount === undefined ||
      category === undefined ||
      month === undefined ||
      year === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    if (
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !String(category).trim() ||
      !Number.isInteger(Number(month)) ||
      Number(month) < 1 ||
      Number(month) > 12 ||
      !Number.isInteger(Number(year)) ||
      Number(year) < 2000
    ) {
      return res.status(400).json({
        message: "Please provide valid budget details",
      });
    }

    const budget = await prisma.budget.update({
      where: {
        id: budgetId,
      },
      data: {
        amount: Number(amount),
        category: String(category).trim(),
        month: Number(month),
        year: Number(year),
      },
    });

    return res.status(200).json({
      message: "Budget updated successfully",
      budget,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "A budget for this category and month already exists",
      });
    }

    console.error("Update budget error:", error);

    return res.status(500).json({
      message: "Failed to update budget",
    });
  }
};

// Delete a budget
export const deleteBudget = async (req, res) => {
  try {
    const budgetId = Number(req.params.id);

    if (!Number.isInteger(budgetId) || budgetId <= 0) {
      return res.status(400).json({
        message: "Invalid budget ID",
      });
    }

    const existingBudget = await prisma.budget.findFirst({
      where: {
        id: budgetId,
        userId: req.user.userId,
      },
    });

    if (!existingBudget) {
      return res.status(404).json({
        message: "Budget not found",
      });
    }

    await prisma.budget.delete({
      where: {
        id: budgetId,
      },
    });

    return res.status(200).json({
      message: "Budget deleted successfully",
    });
  } catch (error) {
    console.error("Delete budget error:", error);

    return res.status(500).json({
      message: "Failed to delete budget",
    });
  }
};