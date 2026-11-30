
import DashboardLayout from "../components/DashboardLayout";

function Transactions() {
  return (
    <DashboardLayout>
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

        <button className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-emerald-400">
          Add Transaction
        </button>
      </div>

      {/* Transaction Summary */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {[
          { title: "Total Income", amount: "KES 0.00" },
          { title: "Total Expenses", amount: "KES 0.00" },
          { title: "Net Balance", amount: "KES 0.00" },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-gray-800 bg-gray-900 p-6"
          >
            <p className="text-sm text-gray-400">{item.title}</p>
            <h2 className="mt-4 text-2xl font-bold">{item.amount}</h2>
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
              <tr>
                <td
                  colSpan="5"
                  className="px-4 py-16 text-center text-sm text-gray-500"
                >
                  No transactions recorded yet.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default Transactions;
