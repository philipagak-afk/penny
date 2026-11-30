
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

    // Validate required fields
    if (!title || !amount || !type || !category || !date) {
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

    // Find or create the category
    let transactionCategory = await prisma.category.findFirst({
      where: {
        name: category,
        type,
      },
    });

    if (!transactionCategory) {
      transactionCategory = await prisma.category.create({
        data: {
          name: category,
          type,
        },
      });
    }

    // Save transaction
    const transaction = await prisma.transaction.create({
      data: {
        title,
        amount: parsedAmount,
        type,
        description: description || null,
        date: parsedDate,
        userId: req.user.userId,
        categoryId: transactionCategory.id,
      },
      include: {
        category: true,
      },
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
      where: {
        userId: req.user.userId,
      },
      include: {
        category: true,
      },
      orderBy: {
        date: "desc",
      },
    });

    return res.status(200).json({
      transactions,
    });
  } catch (error) {
    console.error("Get transactions error:", error);

    return res.status(500).json({
      message: "Unable to retrieve transactions.",
    });
  }
};
