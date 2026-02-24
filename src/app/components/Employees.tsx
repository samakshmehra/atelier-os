import React, { useState } from "react";
import { Plus, Trash2, UserCheck, Package, Phone } from "lucide-react";
import { useAppState } from "./store";

const avatarColors = [
  "bg-blue-100 text-blue-700", "bg-purple-100 text-purple-700",
  "bg-pink-100 text-pink-700", "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700", "bg-cyan-100 text-cyan-700",
];

function getColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

function getInitials(name: string) {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

export function Employees() {
  const { employees, orders, addEmployee, removeEmployee } = useAppState();
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleAdd = () => {
    const name = newName.trim();
    const phone = newPhone.trim();
    if (!name) return;
    addEmployee(name, phone);
    setNewName("");
    setNewPhone("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAdd();
  };

  const getActiveOrderCount = (empId: string) =>
    orders.filter(o => o.assignedTo === empId && o.status === "in-progress").length;

  const getTotalOrderCount = (empId: string) =>
    orders.filter(o => o.assignedTo === empId).length;

  return (
    <div className="px-4 sm:px-6 py-5">
      <div className="mb-4">
        <h2 className="text-gray-900" style={{ fontSize: "1.25rem", fontWeight: 700 }}>Team</h2>
        <p className="text-gray-400 mt-0.5" style={{ fontSize: "0.75rem" }}>{employees.length} member{employees.length !== 1 ? "s" : ""}</p>
      </div>

      {/* Add employee */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100/80 p-4 mb-5 max-w-md">
        <p className="text-gray-600 mb-3" style={{ fontSize: "0.8125rem", fontWeight: 600 }}>Add Team Member</p>
        <div className="space-y-2.5">
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all"
            style={{ fontSize: "0.875rem" }}
            placeholder="Employee name"
          />
          <input
            value={newPhone}
            onChange={e => setNewPhone(e.target.value)}
            onKeyDown={handleKeyDown}
            type="tel"
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all"
            style={{ fontSize: "0.875rem" }}
            placeholder="WhatsApp phone number"
          />
          <button
            onClick={handleAdd}
            disabled={!newName.trim()}
            className="flex items-center justify-center gap-1.5 w-full py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            style={{ fontSize: "0.875rem", fontWeight: 600 }}
          >
            <Plus size={15} /> Add Member
          </button>
        </div>
      </div>

      {/* Employee list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {employees.length === 0 && (
          <div className="col-span-full text-center py-12">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <UserCheck size={20} className="text-gray-400" />
            </div>
            <p className="text-gray-400" style={{ fontSize: "0.8125rem" }}>No team members yet</p>
            <p className="text-gray-300 mt-1" style={{ fontSize: "0.75rem" }}>Add employees to assign orders</p>
          </div>
        )}
        {employees.map(emp => {
          const activeCount = getActiveOrderCount(emp.id);
          const totalCount = getTotalOrderCount(emp.id);
          return (
            <div key={emp.id} className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-100/80 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${getColor(emp.name)}`}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700 }}>{getInitials(emp.name)}</span>
                </div>
                <div>
                  <span className="text-gray-900 block" style={{ fontSize: "0.875rem", fontWeight: 600 }}>{emp.name}</span>
                  {emp.phone && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <Phone size={10} className="text-gray-400" />
                      <span className="text-gray-400" style={{ fontSize: "0.6875rem" }}>{emp.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 mt-0.5">
                    {activeCount > 0 && (
                      <span className="flex items-center gap-1 text-amber-600" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>
                        <Package size={10} /> {activeCount} active
                      </span>
                    )}
                    <span className="text-gray-400" style={{ fontSize: "0.6875rem" }}>
                      {totalCount} total order{totalCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              </div>
              {confirmDelete === emp.id ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => { removeEmployee(emp.id); setConfirmDelete(null); }}
                    className="px-2.5 py-1.5 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-all"
                    style={{ fontSize: "0.6875rem", fontWeight: 600 }}
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setConfirmDelete(null)}
                    className="px-2.5 py-1.5 text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"
                    style={{ fontSize: "0.6875rem", fontWeight: 500 }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(emp.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-400 hover:bg-red-50 transition-all"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
