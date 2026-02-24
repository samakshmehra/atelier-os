import React, { useState, useMemo } from "react";
import { Users, Package, Clock, CheckCircle, Truck, IndianRupee, CalendarClock } from "lucide-react";
import { useAppState } from "./store";

type Filter = "all" | "month" | "last";

export function Dashboard() {
  const { customers, orders, businessName } = useAppState();
  const [filter, setFilter] = useState<Filter>("all");

  const filteredOrders = useMemo(() => {
    if (filter === "all") return orders;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    if (filter === "month") {
      return orders.filter(o => {
        const d = new Date(o.deliveryDate);
        return d.getFullYear() === year && d.getMonth() === month;
      });
    }
    const lm = month === 0 ? 11 : month - 1;
    const ly = month === 0 ? year - 1 : year;
    return orders.filter(o => {
      const d = new Date(o.deliveryDate);
      return d.getFullYear() === ly && d.getMonth() === lm;
    });
  }, [orders, filter]);

  const stats = useMemo(() => {
    const inProgress = filteredOrders.filter(o => o.status === "in-progress").length;
    const ready = filteredOrders.filter(o => o.status === "ready").length;
    const delivered = filteredOrders.filter(o => o.status === "delivered").length;
    const pending = filteredOrders.reduce((sum, o) => sum + Math.max(0, o.totalAmount - o.paidAmount), 0);
    return { totalCustomers: customers.length, totalOrders: filteredOrders.length, inProgress, ready, delivered, pending };
  }, [filteredOrders, customers]);

  const dueOrders = useMemo(() => {
    return orders
      .filter(o => o.status !== "delivered")
      .sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime())
      .slice(0, 8);
  }, [orders]);

  const getCustomerName = (id: string) => customers.find(c => c.id === id)?.name || "Unknown";

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All Time" },
    { key: "month", label: "This Month" },
    { key: "last", label: "Last Month" },
  ];

  const statCards = [
    { label: "Customers", value: stats.totalCustomers, icon: <Users size={16} />, color: "bg-blue-50 text-blue-600" },
    { label: "Total Orders", value: stats.totalOrders, icon: <Package size={16} />, color: "bg-purple-50 text-purple-600" },
    { label: "In Progress", value: stats.inProgress, icon: <Clock size={16} />, color: "bg-amber-50 text-amber-600" },
    { label: "Ready", value: stats.ready, icon: <CheckCircle size={16} />, color: "bg-emerald-50 text-emerald-600" },
    { label: "Delivered", value: stats.delivered, icon: <Truck size={16} />, color: "bg-gray-100 text-gray-600" },
    { label: "Pending Amt", value: `₹${stats.pending.toLocaleString()}`, icon: <IndianRupee size={16} />, color: "bg-red-50 text-red-500" },
  ];

  const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
    "in-progress": { bg: "bg-amber-50", text: "text-amber-600", label: "In Progress" },
    "ready": { bg: "bg-emerald-50", text: "text-emerald-600", label: "Ready" },
  };

  const isOverdue = (date: string) => new Date(date) < new Date();

  return (
    <div className="px-4 sm:px-6 py-5">
      <div className="mb-5">
        <h2 className="text-gray-900" style={{ fontSize: "1.25rem", fontWeight: 700 }}>Dashboard</h2>
        <p className="text-gray-400 mt-0.5" style={{ fontSize: "0.8125rem" }}>{businessName ? `${businessName} — ` : ""}Overview of your business</p>
      </div>

      {/* Filter pills */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-5 max-w-sm">
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`flex-1 py-2 rounded-lg transition-all ${
              filter === f.key ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
            style={{ fontSize: "0.75rem", fontWeight: filter === f.key ? 600 : 500 }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Stats grid — 2 cols on mobile, 3 cols on sm, 6 cols on lg */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {statCards.map(s => (
          <div key={s.label} className="bg-white rounded-xl p-3.5 shadow-sm border border-gray-100/80">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${s.color} mb-2`}>
              {s.icon}
            </div>
            <p className="text-gray-900" style={{ fontSize: "1.375rem", fontWeight: 700 }}>{s.value}</p>
            <p className="text-gray-400 mt-0.5" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Due orders */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100/80 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100">
          <CalendarClock size={16} className="text-gray-500" />
          <span className="text-gray-800" style={{ fontSize: "0.875rem", fontWeight: 600 }}>Due Soon</span>
          <span className="ml-auto bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full" style={{ fontSize: "0.625rem", fontWeight: 600 }}>{dueOrders.length}</span>
        </div>
        <div className="divide-y divide-gray-50">
          {dueOrders.length === 0 && (
            <p className="text-gray-400 py-8 text-center" style={{ fontSize: "0.8125rem" }}>No pending orders</p>
          )}
          {dueOrders.map(o => {
            const sc = statusConfig[o.status] || { bg: "bg-gray-50", text: "text-gray-500", label: o.status };
            const overdue = isOverdue(o.deliveryDate);
            return (
              <div key={o.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50/50 transition-colors">
                <div className={`w-2 h-2 rounded-full shrink-0 ${overdue ? "bg-red-400" : o.status === "ready" ? "bg-emerald-400" : "bg-amber-400"}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-800 truncate" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{getCustomerName(o.customerId)}</span>
                    <span className={`px-1.5 py-0.5 rounded ${sc.bg} ${sc.text} shrink-0`} style={{ fontSize: "0.5625rem", fontWeight: 600 }}>
                      {sc.label}
                    </span>
                  </div>
                  <p className="text-gray-400 truncate" style={{ fontSize: "0.6875rem" }}>{o.title}</p>
                </div>
                <span className={`shrink-0 ${overdue ? "text-red-500" : "text-gray-400"}`} style={{ fontSize: "0.6875rem", fontWeight: overdue ? 600 : 400 }}>
                  {o.deliveryDate}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}