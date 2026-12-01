
import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import api from "../services/api";

function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch budgets from the backend
  useEffect(() => {
    const fetchBudgets = async () => {
      try {
        const response = await api.get("/budgets");
        setBudgets(response.data.budgets);
      } catch (error) {
        console.error("Failed to fetch budgets:", error);
        setError("Failed to load budgets. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchBudgets();
  }, []);

  // Format money in Kenyan Shillings
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 0,
    }).format(amount);
  };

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
        <div className="grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Total Budgets</p>
            <h2 className="mt-3 text-2xl font-bold">
              {formatCurrency(
                budgets.reduce((total, budget) => total + budget.amount, 0)
              )}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Active Categories</p>
            <h2 className="mt-3 text-2xl font-bold">
              {budgets.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <p className="text-sm text-gray-400">Monthly Budgets</p>
            <h2 className="mt-3 text-2xl font-bold">
              {budgets.filter(
                (budget) =>
                  budget.month === new Date().getMonth() + 1 &&
                  budget.year === new Date().getFullYear()
              ).length}
            </h2>
          </div>
        </div>

        {/* Budget list */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
          <h2 className="text-xl font-semibold">
            Your Budgets
          </h2>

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
            <div className="mt-6 space-y-4">
              {budgets.map((budget) => (
                <div
                  key={budget.id}
                  className="flex flex-col gap-3 rounded-xl border border-gray-800 bg-gray-950 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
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

                  <p className="text-lg font-bold text-emerald-400">
                    {formatCurrency(budget.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Budgets;
