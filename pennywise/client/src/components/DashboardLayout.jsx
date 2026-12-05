
import { useState } from "react";
import Sidebar from "./Sidebar";

function DashboardLayout({ children }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-gray-950 text-white">
      <Sidebar
        isMobileOpen={isMobileOpen}
        onClose={() => setIsMobileOpen(false)}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="flex items-center justify-between border-b border-gray-800 bg-gray-900 px-4 py-4 md:hidden">
          <h1 className="text-xl font-bold tracking-tight">
            Penny<span className="text-emerald-400">Wise</span>
          </h1>

          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg border border-gray-700 px-3 py-2 text-gray-300 transition hover:bg-gray-800"
          >
            <span className="text-xl">☰</span>
          </button>
        </header>

        {/* Main Content */}
        <main className="min-w-0 w-full flex-1 p-4 sm:p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
