
import { NavLink } from "react-router-dom";

const navigation = [
  { name: "Dashboard", path: "/dashboard" },
  { name: "Transactions", path: "/transactions" },
  { name: "Budgets", path: "/budgets" },
  { name: "Analytics", path: "/analytics" },
  { name: "Settings", path: "/settings" },
];

function Sidebar() {
  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-gray-800 bg-gray-900 px-5 py-7 text-white">
      {/* Logo */}
      <div className="mb-12">
        <h1 className="text-2xl font-bold tracking-tight">
          Penny<span className="text-emerald-400">Wise</span>
        </h1>
        <p className="mt-1 text-xs text-gray-500">
          Personal Finance Manager
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
          Menu
        </p>

        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `block rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-500 text-gray-950"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              }`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-800 pt-5">
        <p className="text-xs text-gray-500">
          Manage your money smarter.
        </p>
        <p className="mt-2 text-xs text-gray-600">
          PennyWise © 2026
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
