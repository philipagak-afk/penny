
import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch budgets and transactions
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [budgetResponse, transactionResponse] =
          await Promise.all([
            api.get("/budgets"),
            api.get("/transactions"),
          ]);

        setBudgets(budgetResponse.data.budgets);
        setTransactions(transactionResponse.data.transactions);
      } catch (error) {
        console.error("Failed to fetch budget data:", error);
        setError("Failed to load budget data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Format Kenyan Shillings
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate spending for a particular budget
  const getBudgetSpending = (budget) => {
    return transactions
      .filter((transaction) => {
        const transactionDate = new Date(transaction.date);

        return (
          transaction.type === "EXPENSE" &&
          transaction.category?.name?.trim().toLowerCase() ===
            budget.category.trim().toLowerCase() &&
          transactionDate.getMonth() + 1 === budget.month &&
          transactionDate.getFullYear() === budget.year
        );
      })
      .reduce(
        (total, transaction) => total + Number(transaction.amount),
        0
      );
  };

  // Calculate overall budget statistics
  const totalBudget = budgets.reduce(
    (total, budget) => total + Number(budget.amount),
    0
  );

  const totalSpent = budgets.reduce(
    (total, budget) => total + getBudgetSpending(budget),
    0
  );

  const remainingBudget = totalBudget - totalSpent;

  const currentMonthBudgets = budgets.filter(
    (budget) =>
      budget.month === new Date().getMonth() + 1 &&
      budget.year === new Date().getFullYear()
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page heading */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Budgets
          </h1>
          <p className="mt-2 text-gray-400">
            Set spending limits and stay in control of your money.
          </p>
        </div>

        {/* Budget summary */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Total Budgets</p>
            <h2 className="mt-3 text-2xl font-bold">
              {formatCurrency(totalBudget)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Total Spent</p>
            <h2 className="mt-3 text-2xl font-bold text-red-400">
              {formatCurrency(totalSpent)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Remaining Budget</p>
            <h2 className={`mt-3 text-2xl font-bold ${
              remainingBudget < 0
                ? "text-red-400"
                : "text-emerald-400"
            }`}>
              {formatCurrency(remainingBudget)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Current Month Budgets</p>
            <h2 className="mt-3 text-2xl font-bold">
              {currentMonthBudgets.length}
            </h2>
          </div>
        </div>

        {/* Budget list */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="text-xl font-semibold">
            Your Budgets
          </h2>

          {loading ? (
            <p className="mt-6 text-gray-400">
              Loading budgets...
            </p>
          ) : error ? (
            <p className="mt-6 text-red-400">{error}</p>
          ) : budgets.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-400">
                You haven't created any budgets yet.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {budgets.map((budget) => {
                const spent = getBudgetSpending(budget);
                const remaining = budget.amount - spent;
                const progress = (spent / budget.amount) * 100;

                return (
                  <div
                    key={budget.id}
                    className="rounded-xl border border-gray-800 bg-gray-950 p-5"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="font-semibold">
                          {budget.category}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {new Date(
                            budget.year,
                            budget.month - 1
                          ).toLocaleDateString("en-KE", {
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-lg font-bold">
                          {formatCurrency(budget.amount)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Budget limit
                        </p>
                      </div>
                    </div>

                    {/* Spending information */}
                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">
                          Amount Spent
                        </p>
                        <p className="mt-1 font-semibold text-red-400">
                          {formatCurrency(spent)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500">
                          Remaining
                        </p>
                        <p className={`mt-1 font-semibold ${
                          remaining < 0
                            ? "text-red-400"
                            : "text-emerald-400"
                        }`}>
                          {formatCurrency(remaining)}
                        </p>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-5">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-gray-400">
                          Spending progress
                        </span>

                        <span className={
                          progress >= 100
                            ? "text-red-400"
                            : "text-emerald-400"
                        }>
                          {progress.toFixed(1)}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-gray-800">
                        <div
                          className={`h-full rounded-full transition-all ${
                            progress >= 100
                              ? "bg-red-500"
                              : "bg-emerald-500"
                          }`}
                          style={{
                            width: `${Math.min(progress, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Budgets;
