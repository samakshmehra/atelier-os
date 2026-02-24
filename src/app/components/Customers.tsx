import React, { useState, useMemo } from "react";
import { Plus, Search, Users } from "lucide-react";
import { useAppState } from "./store";
import { CustomerCard } from "./CustomerCard";
import { CustomerModal } from "./CustomerModal";
import type { Customer } from "./store";

export function Customers() {
  const { customers, orders, addCustomer, updateCustomer, deleteCustomer } = useAppState();
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return customers;
    const q = search.toLowerCase();
    return customers.filter(c => c.name.toLowerCase().includes(q) || c.mobile.includes(q));
  }, [customers, search]);

  const getLastOrder = (customerId: string) => {
    return orders
      .filter(o => o.customerId === customerId)
      .sort((a, b) => new Date(b.deliveryDate).getTime() - new Date(a.deliveryDate).getTime())[0];
  };

  const handleSave = (data: any) => {
    if (data.id) updateCustomer(data);
    else addCustomer(data);
  };

  const handleEdit = (c: Customer) => { setEditCustomer(c); setModalOpen(true); };
  const handleAdd = () => { setEditCustomer(null); setModalOpen(true); };

  return (
    <div className="px-4 sm:px-6 py-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-gray-900" style={{ fontSize: "1.25rem", fontWeight: 700 }}>Customers</h2>
          <p className="text-gray-400 mt-0.5" style={{ fontSize: "0.75rem" }}>{customers.length} total</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-900 text-white rounded-xl hover:bg-gray-800 active:scale-[0.97] transition-all shadow-sm"
          style={{ fontSize: "0.8125rem", fontWeight: 600 }}
        >
          <Plus size={15} /> Add
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-5 max-w-md">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all shadow-sm"
          style={{ fontSize: "0.875rem" }}
          placeholder="Search by name or phone..."
        />
      </div>

      {/* Cards — responsive grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Users size={20} className="text-gray-400" />
            </div>
            <p className="text-gray-400" style={{ fontSize: "0.8125rem" }}>No customers found</p>
          </div>
        )}
        {filtered.map(c => (
          <CustomerCard
            key={c.id}
            customer={c}
            lastOrder={getLastOrder(c.id)}
            onEdit={handleEdit}
            onDelete={deleteCustomer}
          />
        ))}
      </div>

      <CustomerModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditCustomer(null); }}
        onSave={handleSave}
        customer={editCustomer}
      />
    </div>
  );
}
