
import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/currency";

function Budgets() {
  const { user } = useAuth();
  const currency = user?.currency || "KES";

  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingBudget, setEditingBudget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState({
    amount: "",
    category: "",
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });

  // Fetch budgets and transactions
  const fetchData = async () => {
    try {
      setError("");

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

  useEffect(() => {
    fetchData();
  }, []);

  // Format amounts using the selected currency
  const formatAmount = (amount) =>
    formatCurrency(Number(amount) || 0, currency);

  // Calculate spending for a budget
  const getBudgetSpending = (budget) => {
    return transactions
      .filter((transaction) => {
        const transactionDate = new Date(transaction.date);

        return (
          transaction.type === "EXPENSE" &&
          transaction.category?.name?.trim().toLowerCase() ===
            budget.category.trim().toLowerCase() &&
          transactionDate.getMonth() + 1 === Number(budget.month) &&
          transactionDate.getFullYear() === Number(budget.year)
        );
      })
      .reduce(
        (total, transaction) =>
          total + Number(transaction.amount),
        0
      );
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      amount: "",
      category: "",
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
    });

    setEditingBudget(null);
    setFormError("");
    setShowForm(false);
  };

  // Open form for editing
  const handleEdit = (budget) => {
    setEditingBudget(budget.id);

    setFormData({
      amount: budget.amount,
      category: budget.category,
      month: budget.month,
      year: budget.year,
    });

    setFormError("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Create or update budget
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.category.trim()) {
      setFormError("Please enter a category.");
      return;
    }

    if (Number(formData.amount) <= 0) {
      setFormError("Budget amount must be greater than zero.");
      return;
    }

    const budgetData = {
      amount: Number(formData.amount),
      category: formData.category.trim(),
      month: Number(formData.month),
      year: Number(formData.year),
    };

    try {
      setSaving(true);

      if (editingBudget) {
        await api.put(`/budgets/${editingBudget}`, budgetData);
      } else {
        await api.post("/budgets", budgetData);
      }

      await fetchData();
      resetForm();
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete budget
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this budget?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await api.delete(`/budgets/${id}`);

      setBudgets((previous) =>
        previous.filter((budget) => budget.id !== id)
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to delete budget. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Summary calculations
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
      Number(budget.month) === new Date().getMonth() + 1 &&
      Number(budget.year) === new Date().getFullYear()
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Budgets
            </h1>
            <p className="mt-2 text-gray-400">
              Set spending limits and stay in control of your money.
            </p>
          </div>

          <button
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setEditingBudget(null);
                setFormError("");
                setShowForm(true);
              }
            }}
            className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-emerald-400"
          >
            {showForm ? "Cancel" : "+ Create Budget"}
          </button>
        </div>

        {/* Create and edit form */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-gray-800 bg-gray-900 p-6"
          >
            <h2 className="text-xl font-semibold">
              {editingBudget ? "Edit Budget" : "Create a Budget"}
            </h2>

            {formError && (
              <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {formError}
              </p>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Category
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Food"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      category: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Budget Amount ({currency})
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  placeholder="10000"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      amount: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Month
                </label>
                <select
                  value={formData.month}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      month: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                >
                  {Array.from({ length: 12 }, (_, index) => (
                    <option key={index + 1} value={index + 1}>
                      {new Date(2000, index).toLocaleString("en", {
                        month: "long",
                      })}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Year
                </label>
                <input
                  type="number"
                  min="2000"
                  max="2100"
                  required
                  value={formData.year}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      year: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-gray-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingBudget
                    ? "Update Budget"
                    : "Save Budget"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-gray-700 px-6 py-3 font-semibold text-gray-300 transition hover:bg-gray-800"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Summary cards */}
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Total Budgets</p>
            <h2 className="mt-3 text-2xl font-bold">
              {formatAmount(totalBudget)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Total Spent</p>
            <h2 className="mt-3 text-2xl font-bold text-red-400">
              {formatAmount(totalSpent)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Remaining Budget</p>
            <h2 className={`mt-3 text-2xl font-bold ${
              remainingBudget < 0
                ? "text-red-400"
                : "text-emerald-400"
            }`}>
              {formatAmount(remainingBudget)}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">
              Current Month Budgets
            </p>
            <h2 className="mt-3 text-2xl font-bold">
              {currentMonthBudgets.length}
            </h2>
          </div>
        </div>

        {/* Budget list */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="text-xl font-semibold">Your Budgets</h2>

          {loading ? (
            <p className="mt-6 text-gray-400">Loading budgets...</p>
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
                const remaining = Number(budget.amount) - spent;
                const progress =
                  (spent / Number(budget.amount)) * 100;

                return (
                  <div
                    key={budget.id}
                    className="rounded-xl border border-gray-800 bg-gray-950 p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
                          {formatAmount(budget.amount)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Budget limit
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">
                          Amount Spent
                        </p>
                        <p className="mt-1 font-semibold text-red-400">
                          {formatAmount(spent)}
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
                          {formatAmount(remaining)}
                        </p>
                      </div>
                    </div>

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

                    {/* Edit and delete buttons */}
                    <div className="mt-5 flex gap-3 border-t border-gray-800 pt-4">
                      <button
                        onClick={() => handleEdit(budget)}
                        className="rounded-lg border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition hover:border-emerald-500 hover:text-emerald-400"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(budget.id)}
                        disabled={deletingId === budget.id}
                        className="rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                      >
                        {deletingId === budget.id
                          ? "Deleting..."
                          : "Delete"}
                      </button>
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
