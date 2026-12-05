
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/currency";

const COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#84cc16",
];

function Analytics() {
  const { user } = useAuth();
  const currency = user?.currency || "KES";

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await api.get("/transactions");
        setTransactions(response.data.transactions);
      } catch (error) {
        console.error("Analytics loading error:", error);
        setError("Unable to load analytics data.");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Format amounts using the selected currency
  const formatAmount = (amount) =>
    formatCurrency(Number(amount) || 0, currency);

  // Overall calculations
  const income = transactions
    .filter((transaction) => transaction.type === "INCOME")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const expenses = transactions
    .filter((transaction) => transaction.type === "EXPENSE")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  const balance = income - expenses;

  // Monthly income and expenses for the last six months
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const monthTransactions = transactions.filter((transaction) => {
      const transactionDate = new Date(transaction.date);

      return (
        transactionDate.getMonth() === month &&
        transactionDate.getFullYear() === year
      );
    });

    return {
      month: date.toLocaleDateString("en", { month: "short" }),
      income: monthTransactions
        .filter((transaction) => transaction.type === "INCOME")
        .reduce((total, transaction) => total + Number(transaction.amount), 0),
      expenses: monthTransactions
        .filter((transaction) => transaction.type === "EXPENSE")
        .reduce((total, transaction) => total + Number(transaction.amount), 0),
    };
  });

  // Expenses grouped by category
  const categoryTotals = transactions
    .filter((transaction) => transaction.type === "EXPENSE")
    .reduce((totals, transaction) => {
      const category = transaction.category?.name || "Uncategorized";

      totals[category] =
        (totals[category] || 0) + Number(transaction.amount);

      return totals;
    }, {});

  const categoryData = Object.entries(categoryTotals).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  const hasTransactions = transactions.length > 0;

  if (loading) {
    return (
      <DashboardLayout>
        <p className="text-gray-400">Loading analytics...</p>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <p className="text-red-400">{error}</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Heading */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Analytics
          </h1>
          <p className="mt-2 text-gray-400">
            Understand your financial performance and spending habits.
          </p>
        </div>

        {/* Summary cards */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Total Income</p>
            <h2 className="mt-3 text-2xl font-bold text-emerald-400">
              {formatAmount(income)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Total Expenses</p>
            <h2 className="mt-3 text-2xl font-bold text-red-400">
              {formatAmount(expenses)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Net Balance</p>
            <h2 className={`mt-3 text-2xl font-bold ${
              balance >= 0 ? "text-emerald-400" : "text-red-400"
            }`}>
              {formatAmount(balance)}
            </h2>
          </div>
        </div>

        {!hasTransactions ? (
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-10 text-center">
            <h2 className="text-xl font-semibold">
              No analytics available yet
            </h2>
            <p className="mt-2 text-gray-400">
              Add some transactions to start seeing your financial insights.
            </p>
          </div>
        ) : (
          <>
            {/* Monthly comparison chart */}
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
              <h2 className="text-xl font-semibold">
                Monthly Income vs Expenses
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your financial activity over the last six months.
              </p>

              <div className="mt-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" stroke="#9ca3af" />
                    <YAxis
                      stroke="#9ca3af"
                      tickFormatter={(value) => `${value / 1000}k`}
                    />
                    <Tooltip
                      formatter={(value) => formatAmount(value)}
                      contentStyle={{
                        backgroundColor: "#111827",
                        border: "1px solid #374151",
                        borderRadius: "12px",
                        color: "#fff",
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="income"
                      name="Income"
                      fill="#10b981"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="expenses"
                      name="Expenses"
                      fill="#ef4444"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category chart */}
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
              <h2 className="text-xl font-semibold">
                Expenses by Category
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                See which categories take up most of your spending.
              </p>

              {categoryData.length === 0 ? (
                <p className="py-12 text-center text-gray-400">
                  No expense transactions available.
                </p>
              ) : (
                <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:items-center">
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={110}
                          label={({ name, percent }) =>
                            `${name} ${(percent * 100).toFixed(0)}%`
                          }
                        >
                          {categoryData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => formatAmount(value)}
                          contentStyle={{
                            backgroundColor: "#111827",
                            border: "1px solid #374151",
                            borderRadius: "12px",
                            color: "#fff",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-4">
                    {categoryData.map((category, index) => (
                      <div
                        key={category.name}
                        className="flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{
                              backgroundColor:
                                COLORS[index % COLORS.length],
                            }}
                          />
                          <span className="text-sm text-gray-300">
                            {category.name}
                          </span>
                        </div>

                        <span className="text-sm font-semibold">
                          {formatAmount(category.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Analytics;