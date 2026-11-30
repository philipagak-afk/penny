
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

const summaryCards = [
  {
    title: "Total Balance",
    amount: "KES 0.00",
    description: "Your current balance",
    accent: "text-white",
  },
  {
    title: "Total Income",
    amount: "KES 0.00",
    description: "Money coming in",
    accent: "text-emerald-400",
  },
  {
    title: "Total Expenses",
    amount: "KES 0.00",
    description: "Money going out",
    accent: "text-red-400",
  },
  {
    title: "Total Savings",
    amount: "KES 0.00",
    description: "Your saved money",
    accent: "text-blue-400",
  },
];

function Dashboard() {
  const { user } = useAuth();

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
              {card.amount}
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
              Your income and expenses will appear here.
            </p>
          </div>

          <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-gray-700">
            <p className="text-sm text-gray-500">
              No financial data available yet
            </p>
          </div>
        </div>

        {/* Quick Summary */}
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
                KES 0.00
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-400">Expenses</p>
              <p className="mt-2 text-xl font-bold text-red-400">
                KES 0.00
              </p>
            </div>

            <div className="border-t border-gray-800 pt-5">
              <p className="text-sm text-gray-400">Remaining</p>
              <p className="mt-2 text-xl font-bold">
                KES 0.00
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

          <button className="text-sm font-medium text-emerald-400 transition hover:text-emerald-300">
            View all
          </button>
        </div>

        <div className="flex min-h-32 items-center justify-center">
          <p className="text-sm text-gray-500">
            No transactions yet. Your activity will appear here.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
