
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { formatCurrency } from "../utils/currency";

function Dashboard() {
  const { user } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch transactions from the backend
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await api.get("/transactions");
        setTransactions(response.data.transactions || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load financial information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Calculate all-time income
  const totalIncome = transactions
    .filter((item) => item.type === "INCOME")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Calculate all-time expenses
  const totalExpenses = transactions
    .filter((item) => item.type === "EXPENSE")
    .reduce((total, item) => total + Number(item.amount), 0);

  // Calculate current balance
  const totalBalance = totalIncome - totalExpenses;

  // Get current month's transactions
  const currentDate = new Date();

  const monthlyTransactions = transactions.filter((item) => {
    const transactionDate = new Date(item.date);

    return (
      transactionDate.getMonth() === currentDate.getMonth() &&
      transactionDate.getFullYear() === currentDate.getFullYear()
    );
  });

  const monthlyIncome = monthlyTransactions
    .filter((item) => item.type === "INCOME")
    .reduce((total, item) => total + Number(item.amount), 0);

  const monthlyExpenses = monthlyTransactions
    .filter((item) => item.type === "EXPENSE")
    .reduce((total, item) => total + Number(item.amount), 0);

  const monthlyBalance = monthlyIncome - monthlyExpenses;

  // Format amounts using the user's selected currency
  const currency = user?.currency || "KES";
  const formatAmount = (amount) => formatCurrency(amount, currency);

  // Summary cards
  const summaryCards = [
    {
      title: "Total Balance",
      amount: formatAmount(totalBalance),
      description: "Your current balance",
      accent: "text-white",
    },
    {
      title: "Total Income",
      amount: formatAmount(totalIncome),
      description: "Money coming in",
      accent: "text-emerald-400",
    },
    {
      title: "Total Expenses",
      amount: formatAmount(totalExpenses),
      description: "Money going out",
      accent: "text-red-400",
    },
    {
      title: "Total Transactions",
      amount: transactions.length,
      description: "Recorded financial activities",
      accent: "text-blue-400",
    },
  ];

  // Chart bar sizing
  const highestMonthlyValue = Math.max(
    monthlyIncome,
    monthlyExpenses,
    1
  );

  const incomeHeight = (monthlyIncome / highestMonthlyValue) * 100;
  const expensesHeight = (monthlyExpenses / highestMonthlyValue) * 100;

  // Get five most recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-emerald-400">
            OVERVIEW
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user?.name || "User"}
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Here's what's happening with your finances.
          </p>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 px-4 py-3">
          <p className="text-xs text-gray-500">Account status</p>
          <p className="mt-1 text-sm font-medium text-emerald-400">
            Active
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-gray-800 bg-gray-900 p-6 transition duration-300 hover:-translate-y-1 hover:border-gray-700"
          >
            <p className="text-sm font-medium text-gray-400">
              {card.title}
            </p>

            <h2 className={`mt-5 text-2xl font-bold tracking-tight ${card.accent}`}>
              {loading ? "Loading..." : card.amount}
            </h2>

            <p className="mt-3 text-xs text-gray-500">
              {card.description}
            </p>
          </div>
        ))}
      </div>

      {/* Financial Overview */}
      <div className="mb-10 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6 xl:col-span-2">
          <div className="mb-8">
            <h2 className="text-lg font-semibold">
              Financial Overview
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Income versus expenses this month.
            </p>
          </div>

          {loading ? (
            <div className="flex h-56 items-center justify-center">
              <p className="text-sm text-gray-500">
                Loading financial data...
              </p>
            </div>
          ) : monthlyTransactions.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-gray-700">
              <p className="text-sm text-gray-500">
                No financial data available this month.
              </p>
            </div>
          ) : (
            <div className="flex h-56 items-end justify-center gap-16 rounded-xl border border-gray-800 bg-gray-950/40 px-6 pb-6 pt-4">
              <div className="flex h-full flex-col items-center justify-end gap-3">
                <div
                  className="w-16 rounded-t-lg bg-emerald-500 transition-all duration-500"
                  style={{
                    height: `${Math.max(incomeHeight, 3)}%`,
                  }}
                />

                <p className="text-sm font-medium text-gray-400">
                  Income
                </p>

                <p className="text-xs text-emerald-400">
                  {formatAmount(monthlyIncome)}
                </p>
              </div>

              <div className="flex h-full flex-col items-center justify-end gap-3">
                <div
                  className="w-16 rounded-t-lg bg-red-500 transition-all duration-500"
                  style={{
                    height: `${Math.max(expensesHeight, 3)}%`,
                  }}
                />

                <p className="text-sm font-medium text-gray-400">
                  Expenses
                </p>

                <p className="text-xs text-red-400">
                  {formatAmount(monthlyExpenses)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Monthly Summary */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="text-lg font-semibold">
            Monthly Summary
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your monthly financial activity.
          </p>

          <div className="mt-8 space-y-6">
            <div>
              <p className="text-sm text-gray-400">Income</p>

              <p className="mt-2 text-xl font-bold text-emerald-400">
                {loading ? "Loading..." : formatAmount(monthlyIncome)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Expenses</p>

              <p className="mt-2 text-xl font-bold text-red-400">
                {loading ? "Loading..." : formatAmount(monthlyExpenses)}
              </p>
            </div>

            <div className="border-t border-gray-800 pt-5">
              <p className="text-sm text-gray-400">Remaining</p>

              <p className="mt-2 text-xl font-bold">
                {loading ? "Loading..." : formatAmount(monthlyBalance)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">
              Recent Transactions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Keep track of your latest financial activity.
            </p>
          </div>

          <Link
            to="/transactions"
            className="text-sm font-medium text-emerald-400 transition hover:text-emerald-300"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-32 items-center justify-center">
            <p className="text-sm text-gray-500">
              Loading transactions...
            </p>
          </div>
        ) : recentTransactions.length === 0 ? (
          <div className="flex min-h-32 items-center justify-center">
            <p className="text-sm text-gray-500">
              No transactions yet. Your activity will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-800 text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-4 py-4">Transaction</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Amount</th>
                </tr>
              </thead>

              <tbody>
                {recentTransactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="border-b border-gray-800/70 last:border-0"
                  >
                    <td className="px-4 py-5 font-medium">
                      {transaction.title}
                    </td>

                    <td className="px-4 py-5 text-gray-400">
                      {transaction.category?.name || "Uncategorized"}
                    </td>

                    <td className="px-4 py-5 text-gray-400">
                      {new Date(transaction.date).toLocaleDateString()}
                    </td>

                    <td
                      className={`px-4 py-5 text-right font-semibold ${
                        transaction.type === "INCOME"
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      {transaction.type === "INCOME" ? "+" : "-"}
                      {formatAmount(Number(transaction.amount))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
