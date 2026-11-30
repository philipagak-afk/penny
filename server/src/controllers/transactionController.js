
import prisma from "../config/prisma.js";

// Create a transaction
export const createTransaction = async (req, res) => {
  try {
    const {
      title,
      amount,
      type,
      category,
      description,
      date,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      amount === undefined ||
      !category ||
      !type ||
      !date
    ) {
      return res.status(400).json({
        message: "Please provide all required transaction details.",
      });
    }

    const parsedAmount = Number(amount);
    const parsedDate = new Date(date);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than zero.",
      });
    }

    if (!["INCOME", "EXPENSE"].includes(type)) {
      return res.status(400).json({
        message: "Invalid transaction type.",
      });
    }

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: "Please provide a valid date.",
      });
    }

    let transactionCategory = await prisma.category.findFirst({
      where: { name: category, type },
    });

    if (!transactionCategory) {
      transactionCategory = await prisma.category.create({
        data: { name: category, type },
      });
    }

    const transaction = await prisma.transaction.create({
      data: {
        title: title.trim(),
        amount: parsedAmount,
        type,
        description: description || null,
        date: parsedDate,
        userId: req.user.userId,
        categoryId: transactionCategory.id,
      },
      include: { category: true },
    });

    return res.status(201).json({
      message: "Transaction created successfully.",
      transaction,
    });
  } catch (error) {
    console.error("Create transaction error:", error);

    return res.status(500).json({
      message: "Unable to create transaction.",
    });
  }
};

// Get all transactions belonging to the logged-in user
export const getTransactions = async (req, res) => {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.user.userId },
      include: { category: true },
      orderBy: { date: "desc" },
    });

    return res.status(200).json({ transactions });
  } catch (error) {
    console.error("Get transactions error:", error);

    return res.status(500).json({
      message: "Unable to retrieve transactions.",
    });
  }
};

// Update a transaction
export const updateTransaction = async (req, res) => {
  try {
    const transactionId = Number(req.params.id);
    const {
      title,
      amount,
      type,
      category,
      description,
      date,
    } = req.body;

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return res.status(400).json({
        message: "Invalid transaction ID.",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      amount === undefined ||
      !category ||
      !type ||
      !date
    ) {
      return res.status(400).json({
        message: "Please provide all required transaction details.",
      });
    }

    const parsedAmount = Number(amount);
    const parsedDate = new Date(date);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        message: "Amount must be greater than zero.",
      });
    }

    if (!["INCOME", "EXPENSE"].includes(type)) {
      return res.status(400).json({
        message: "Invalid transaction type.",
      });
    }

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: "Please provide a valid date.",
      });
    }

    const existingTransaction = await prisma.transaction.findFirst({
      where: {
        id: transactionId,
        userId: req.user.userId,
      },
    });

    if (!existingTransaction) {
      return res.status(404).json({
        message: "Transaction not found.",
      });
    }

    let transactionCategory = await prisma.category.findFirst({
      where: { name: category, type },
    });

    if (!transactionCategory) {
      transactionCategory = await prisma.category.create({
        data: { name: category, type },
      });
    }

    const updatedTransaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: {
        title: title.trim(),
        amount: parsedAmount,
        type,
        description: description || null,
        date: parsedDate,
        categoryId: transactionCategory.id,
      },
      include: { category: true },
    });

    return res.status(200).json({
      message: "Transaction updated successfully.",
      transaction: updatedTransaction,
    });
  } catch (error) {
    console.error("Update transaction error:", error);

    return res.status(500).json({
      message: "Unable to update transaction.",
    });
  }
};

// Delete a transaction
export const deleteTransaction = async (req, res) => {
  try {
    const transactionId = Number(req.params.id);

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return res.status(400).json({
        message: "Invalid transaction ID.",
      });
    }

    const existingTransaction = await prisma.transaction.findFirst({
      where: {
        id: transactionId,
        userId: req.user.userId,
      },
    });

    if (!existingTransaction) {
      return res.status(404).json({
        message: "Transaction not found.",
      });
    }

    await prisma.transaction.delete({
      where: { id: transactionId },
    });

    return res.status(200).json({
      message: "Transaction deleted successfully.",
    });
  } catch (error) {
    console.error("Delete transaction error:", error);

    return res.status(500).json({
      message: "Unable to delete transaction.",
    });
  }
};
