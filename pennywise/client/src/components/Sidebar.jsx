
import { NavLink } from "react-router-dom";

const navigation = [
  { name: "Dashboard", path: "/dashboard" },
  { name: "Transactions", path: "/transactions" },
  { name: "Budgets", path: "/budgets" },
  { name: "Analytics", path: "/analytics" },
  { name: "Settings", path: "/settings" },
];

function NavigationLinks({ onNavigate }) {
  return (
    <nav className="flex-1 space-y-2">
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
        Menu
      </p>

      {navigation.map((item) => (
        <NavLink
          key={item.name}
          to={item.path}
          onClick={onNavigate}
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
  );
}

function Sidebar({ isMobileOpen, onClose }) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden min-h-screen w-64 shrink-0 flex-col border-r border-gray-800 bg-gray-900 px-5 py-7 text-white md:flex">
        <div className="mb-12">
          <h1 className="text-2xl font-bold tracking-tight">
            Penny<span className="text-emerald-400">Wise</span>
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Personal Finance Manager
          </p>
        </div>

        <NavigationLinks />

        <div className="border-t border-gray-800 pt-5">
          <p className="text-xs text-gray-500">
            Manage your money smarter.
          </p>
          <p className="mt-2 text-xs text-gray-600">
            PennyWise © 2026
          </p>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="absolute inset-0 h-full w-full bg-black/70"
          />

          <aside className="absolute inset-y-0 left-0 flex h-full w-72 max-w-[85vw] flex-col border-r border-gray-800 bg-gray-900 px-5 py-7 text-white shadow-2xl">
            <div className="mb-12 flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  Penny<span className="text-emerald-400">Wise</span>
                </h1>
                <p className="mt-1 text-xs text-gray-500">
                  Personal Finance Manager
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="rounded-lg px-3 py-2 text-xl text-gray-400 hover:bg-gray-800 hover:text-white"
              >
                ×
              </button>
            </div>

            <NavigationLinks onNavigate={onClose} />

            <div className="border-t border-gray-800 pt-5">
              <p className="text-xs text-gray-500">
                Manage your money smarter.
              </p>
              <p className="mt-2 text-xs text-gray-600">
                PennyWise © 2026
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;
