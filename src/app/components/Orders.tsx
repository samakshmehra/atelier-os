import React, { useState, useMemo } from "react";
import { Plus, Search, Package } from "lucide-react";
import { useAppState } from "./store";
import { OrderCard } from "./OrderCard";
import { OrderModal } from "./OrderModal";
import type { Order } from "./store";

type Tab = "in-progress" | "ready" | "delivered";

export function Orders() {
  const { orders, customers, updateOrder } = useAppState();
  const [tab, setTab] = useState<Tab>("in-progress");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editOrder, setEditOrder] = useState<Order | null>(null);

  const counts = useMemo(() => ({
    "in-progress": orders.filter(o => o.status === "in-progress").length,
    "ready": orders.filter(o => o.status === "ready").length,
    "delivered": orders.filter(o => o.status === "delivered").length,
  }), [orders]);

  const filtered = useMemo(() => {
    let list = orders.filter(o => o.status === tab);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(o => {
        const c = customers.find(x => x.id === o.customerId);
        return o.title.toLowerCase().includes(q) || (c?.name.toLowerCase().includes(q) ?? false);
      });
    }
    return list.sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime());
  }, [orders, customers, tab, search]);

  const getCustomer = (id: string) => customers.find(c => c.id === id);
  const tabs: { key: Tab; label: string }[] = [
    { key: "in-progress", label: "In Progress" },
    { key: "ready", label: "Ready" },
    { key: "delivered", label: "Delivered" },
  ];

  return (
    <div className="px-4 sm:px-6 py-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-gray-900" style={{ fontSize: "1.25rem", fontWeight: 700 }}>Orders</h2>
          <p className="text-gray-400 mt-0.5" style={{ fontSize: "0.75rem" }}>{orders.length} total</p>
        </div>
        <button
          onClick={() => { setEditOrder(null); setModalOpen(true); }}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 active:scale-[0.97] transition-all shadow-sm"
          style={{ fontSize: "0.8125rem", fontWeight: 600 }}
        >
          <Plus size={15} /> New Order
        </button>
      </div>

      {/* Status tabs */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-4 max-w-md">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              tab === t.key ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
            style={{ fontSize: "0.75rem", fontWeight: tab === t.key ? 600 : 500 }}
          >
            {t.label}
            <span className={`px-1.5 py-0.5 rounded-full ${
              tab === t.key ? "bg-gray-900 text-white" : "bg-gray-200 text-gray-500"
            }`} style={{ fontSize: "0.5625rem", fontWeight: 700 }}>
              {counts[t.key]}
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-5 max-w-md">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all shadow-sm"
          style={{ fontSize: "0.875rem" }}
          placeholder="Search by customer or order..."
        />
      </div>

      {/* Order cards — responsive grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Package size={20} className="text-gray-400" />
            </div>
            <p className="text-gray-400" style={{ fontSize: "0.8125rem" }}>No {tab.replace("-", " ")} orders</p>
          </div>
        )}
        {filtered.map(o => (
          <OrderCard
            key={o.id}
            order={o}
            customer={getCustomer(o.customerId)}
            onEdit={(o) => { setEditOrder(o); setModalOpen(true); }}
            onStatusUpdate={updateOrder}
          />
        ))}
      </div>

      <OrderModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditOrder(null); }}
        order={editOrder}
      />
    </div>
  );
}
