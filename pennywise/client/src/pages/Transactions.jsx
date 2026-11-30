
import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

function Transactions() {
  const [showForm, setShowForm] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    type: "EXPENSE",
    category: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });

  // Load transactions from the backend
  const fetchTransactions = async () => {
    try {
      setError("");

      const response = await api.get("/transactions");

      setTransactions(response.data.transactions);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load transactions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  // Update form fields
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Save transaction to PostgreSQL
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const response = await api.post("/transactions", {
        ...formData,
        amount: Number(formData.amount),
      });

      setTransactions((previous) => [
        response.data.transaction,
        ...previous,
      ]);

      setFormData({
        title: "",
        amount: "",
        type: "EXPENSE",
        category: "",
        description: "",
        date: new Date().toISOString().split("T")[0],
      });

      setShowForm(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save transaction."
      );
    } finally {
      setSaving(false);
    }
  };

  // Calculate financial summaries
  const income = transactions
    .filter((item) => item.type === "INCOME")
    .reduce((total, item) => total + Number(item.amount), 0);

  const expenses = transactions
    .filter((item) => item.type === "EXPENSE")
    .reduce((total, item) => total + Number(item.amount), 0);

  const balance = income - expenses;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
    }).format(amount);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-emerald-400">
            FINANCIAL ACTIVITY
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Transactions
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Manage your income and expenses.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-emerald-400"
        >
          {showForm ? "Close Form" : "Add Transaction"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Add Transaction Form */}
      {showForm && (
        <div className="mb-8 rounded-2xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="mb-6 text-xl font-semibold">
            New Transaction
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Transaction Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Salary, Shopping"
                  required
                  className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Amount (KES)
                </label>

                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  required
                  className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Transaction Type
                </label>

                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
                >
                  <option value="INCOME">Income</option>
                  <option value="EXPENSE">Expense</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Category
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
                >
                  <option value="">Select category</option>
                  <option value="Food">Food</option>
                  <option value="Transport">Transport</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Salary">Salary</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Bills">Bills</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-400">
                  Date
                </label>

                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Description (Optional)
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                placeholder="Add more details..."
                className="w-full rounded-xl border border-gray-700 bg-gray-800 px-4 py-3 text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-gray-700 px-5 py-3 text-sm text-gray-300 transition hover:bg-gray-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Transaction"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[
          {
            title: "Total Income",
            amount: income,
            color: "text-emerald-400",
          },
          {
            title: "Total Expenses",
            amount: expenses,
            color: "text-red-400",
          },
          {
            title: "Net Balance",
            amount: balance,
            color: "text-white",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-gray-800 bg-gray-900 p-6"
          >
            <p className="text-sm text-gray-400">{item.title}</p>

            <h2 className={`mt-4 text-2xl font-bold ${item.color}`}>
              {formatCurrency(item.amount)}
            </h2>
          </div>
        ))}
      </div>

      {/* Transaction History */}
      <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">
            Transaction History
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            A record of your financial activity.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-800 text-xs uppercase tracking-wider text-gray-500">
                <th className="px-4 py-4">Transaction</th>
                <th className="px-4 py-4">Category</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4 text-right">Amount</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center text-gray-500">
                    Loading transactions...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center text-gray-500">
                    No transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="border-b border-gray-800/70 last:border-0"
                  >
                    <td className="px-4 py-5 font-medium">
                      {transaction.title}
                    </td>

                    <td className="px-4 py-5 text-gray-400">
                      {transaction.category?.name}
                    </td>

                    <td className="px-4 py-5 text-gray-400">
                      {new Date(transaction.date).toLocaleDateString()}
                    </td>

                    <td className="px-4 py-5">
                      <span
                        className={
                          transaction.type === "INCOME"
                            ? "text-emerald-400"
                            : "text-red-400"
                        }
                      >
                        {transaction.type}
                      </span>
                    </td>

                    <td className="px-4 py-5 text-right font-semibold">
                      {transaction.type === "INCOME" ? "+" : "-"}
                      {formatCurrency(Number(transaction.amount))}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Transactions;
