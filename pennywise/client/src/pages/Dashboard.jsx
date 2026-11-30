
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      {/* Page heading */}
      <div className="mb-10">
        <p className="mb-2 text-sm text-gray-400">
          Overview
        </p>

        <h1 className="text-3xl font-bold">
          Welcome back, {user?.name || "User"}
        </h1>

        <p className="mt-2 text-gray-400">
          Here's what's happening with your finances.
        </p>
      </div>

      {/* Summary cards placeholder */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {["Total Balance", "Income", "Expenses", "Savings"].map((item) => (
          <div
            key={item}
            className="rounded-2xl border border-gray-800 bg-gray-900 p-6"
          >
            <p className="text-sm text-gray-400">{item}</p>

            <h2 className="mt-4 text-2xl font-bold">
              KES 0.00
            </h2>

            <p className="mt-2 text-xs text-gray-500">
              Your financial overview
            </p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

export default Dashboard;
