import React, { useState } from "react";
import { LogOut, LayoutDashboard, Users, Package, UserCheck, Scissors, Loader2 } from "lucide-react";
import { useAppState } from "./store";
import { Dashboard } from "./Dashboard";
import { Customers } from "./Customers";
import { Orders } from "./Orders";
import { Employees } from "./Employees";

type Tab = "dashboard" | "orders" | "customers" | "employees";

const tabs: { key: Tab; label: string; icon: (s: number) => React.ReactNode }[] = [
  { key: "dashboard", label: "Home", icon: (s) => <LayoutDashboard size={s} /> },
  { key: "orders", label: "Orders", icon: (s) => <Package size={s} /> },
  { key: "customers", label: "Customers", icon: (s) => <Users size={s} /> },
  { key: "employees", label: "Team", icon: (s) => <UserCheck size={s} /> },
];

export function Layout() {
  const { logout, isLoading, businessName } = useAppState();
  const [tab, setTab] = useState<Tab>("dashboard");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200/60 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto w-full">
          {/* Brand row */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-gray-900 rounded-xl flex items-center justify-center shadow-sm">
                <Scissors size={15} className="text-white" />
              </div>
              <div>
                <span className="text-gray-900 block leading-tight" style={{ fontSize: "1.0625rem", fontWeight: 700, letterSpacing: "-0.02em" }}>Atelier OS</span>
                {businessName && (
                  <span className="text-gray-400 block leading-tight" style={{ fontSize: "0.625rem", fontWeight: 500 }}>{businessName}</span>
                )}
              </div>
            </div>
            <button
              onClick={logout}
              className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100 transition-all"
            >
              <LogOut size={17} />
            </button>
          </div>

          {/* Tab bar */}
          <div className="flex px-2 sm:px-4">
            {tabs.map(t => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 relative transition-colors ${
                    active ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
                  }`}
                  style={{ fontSize: "0.8125rem", fontWeight: active ? 600 : 400 }}
                >
                  {t.icon(16)}
                  <span className="hidden sm:inline">{t.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-4 right-4 h-[2.5px] bg-gray-900 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Loading bar */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-3 bg-gray-900 text-white" style={{ fontSize: "0.75rem", fontWeight: 500 }}>
          <Loader2 size={14} className="animate-spin" /> Loading your data...
        </div>
      )}

      {/* Content */}
      <main className="flex-1">
        <div className="max-w-5xl mx-auto w-full">
          {tab === "dashboard" && <Dashboard />}
          {tab === "orders" && <Orders />}
          {tab === "customers" && <Customers />}
          {tab === "employees" && <Employees />}
        </div>
      </main>
    </div>
  );
}
