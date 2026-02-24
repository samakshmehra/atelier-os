import React, { useState, useEffect, useMemo } from "react";
import { X, Search, Plus } from "lucide-react";
import { useAppState, emptyTopMeasurements, emptyBottomMeasurements } from "./store";
import type { Order, Customer } from "./store";

interface Props {
  open: boolean;
  onClose: () => void;
  order?: Order | null;
}

const topFields: { key: keyof Customer["topMeasurements"]; label: string }[] = [
  { key: "length", label: "Length" }, { key: "chest", label: "Chest" }, { key: "upperChest", label: "Upper Chest" },
  { key: "waist", label: "Waist" }, { key: "hip", label: "Hip" }, { key: "sleeveLength", label: "Sleeve Length" },
  { key: "armhole", label: "Armhole" }, { key: "tira", label: "Tira" }, { key: "neckDepthFront", label: "Neck Depth (F)" },
  { key: "backNeckDepth", label: "Back Neck Depth" },
];

const bottomFields: { key: keyof Customer["bottomMeasurements"]; label: string }[] = [
  { key: "pantLength", label: "Pant Length" }, { key: "mori", label: "Mori" }, { key: "knee", label: "Knee" },
  { key: "thigh", label: "Thigh" }, { key: "pantWaist", label: "Pant Waist" }, { key: "pantHipLeft", label: "Pant Hip Left" },
  { key: "pantHipRight", label: "Pant Hip Right" },
];

export function OrderModal({ open, onClose, order }: Props) {
  const { customers, employees, addCustomer, addOrder, updateOrder } = useAppState();
  const [customerId, setCustomerId] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [newName, setNewName] = useState("");
  const [newMobile, setNewMobile] = useState("");
  const [newTop, setNewTop] = useState(emptyTopMeasurements());
  const [newBottom, setNewBottom] = useState(emptyBottomMeasurements());

  const [title, setTitle] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [comment, setComment] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [status, setStatus] = useState<Order["status"]>("in-progress");
  const [assignedTo, setAssignedTo] = useState("");

  useEffect(() => {
    if (order) {
      setCustomerId(order.customerId);
      setTitle(order.title);
      setDeliveryDate(order.deliveryDate);
      setComment(order.comment);
      setTotalAmount(String(order.totalAmount));
      setPaidAmount(String(order.paidAmount));
      setStatus(order.status);
      setAssignedTo(order.assignedTo || "");
      const c = customers.find(x => x.id === order.customerId);
      setCustomerSearch(c?.name || "");
    } else {
      setCustomerId(""); setCustomerSearch(""); setTitle(""); setDeliveryDate("");
      setComment(""); setTotalAmount(""); setPaidAmount("");
      setStatus("in-progress"); setAssignedTo("");
    }
    setShowNewCustomer(false);
  }, [order, open, customers]);

  const filteredCustomers = useMemo(() => {
    if (!customerSearch.trim()) return customers;
    const q = customerSearch.toLowerCase();
    return customers.filter(c => c.name.toLowerCase().includes(q) || c.mobile.includes(q));
  }, [customerSearch, customers]);

  const remaining = Math.max(0, (Number(totalAmount) || 0) - (Number(paidAmount) || 0));

  const handleSaveNewCustomer = () => {
    const c = addCustomer({ name: newName, mobile: newMobile, topMeasurements: newTop, bottomMeasurements: newBottom });
    setCustomerId(c.id); setCustomerSearch(c.name); setShowNewCustomer(false);
    setNewName(""); setNewMobile("");
    setNewTop(emptyTopMeasurements()); setNewBottom(emptyBottomMeasurements());
  };

  const handleSaveOrder = () => {
    const data = {
      customerId, title, deliveryDate, comment,
      totalAmount: Number(totalAmount) || 0,
      paidAmount: Number(paidAmount) || 0,
      status,
      assignedTo: assignedTo || null,
    };
    if (order) updateOrder({ ...data, id: order.id });
    else addOrder(data);
    onClose();
  };

  if (!open) return null;

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all";
  const inputStyle = { fontSize: "0.875rem" };
  const labelStyle = { fontSize: "0.75rem", fontWeight: 600 } as const;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-2xl">
        {/* Drag handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-9 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm flex items-center justify-between px-5 py-3.5 border-b border-gray-100 z-10">
          <span className="text-gray-900" style={{ fontSize: "1.0625rem", fontWeight: 700 }}>{order ? "Edit Order" : "New Order"}</span>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-all">
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-5 space-y-5">
          {/* Customer select */}
          <div className="relative">
            <label className="block mb-1.5 text-gray-600" style={labelStyle}>Customer</label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={customerSearch}
                onChange={e => { setCustomerSearch(e.target.value); setShowCustomerDropdown(true); setCustomerId(""); }}
                onFocus={() => setShowCustomerDropdown(true)}
                className={`${inputClass} pl-9`}
                style={inputStyle}
                placeholder="Search customer..."
              />
            </div>
            {showCustomerDropdown && !customerId && (
              <div className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl max-h-40 overflow-y-auto">
                {filteredCustomers.map(c => (
                  <button
                    key={c.id}
                    onClick={() => { setCustomerId(c.id); setCustomerSearch(c.name); setShowCustomerDropdown(false); }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-gray-50 flex justify-between transition-colors"
                  >
                    <span style={{ fontSize: "0.875rem" }} className="text-gray-800">{c.name}</span>
                    <span style={{ fontSize: "0.75rem" }} className="text-gray-400">{c.mobile}</span>
                  </button>
                ))}
                {filteredCustomers.length === 0 && (
                  <p className="px-3.5 py-2.5 text-gray-400" style={{ fontSize: "0.875rem" }}>No customers found</p>
                )}
              </div>
            )}
            {!showNewCustomer && (
              <button onClick={() => setShowNewCustomer(true)} className="mt-2 flex items-center gap-1 text-gray-500 hover:text-gray-700 transition-colors" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                <Plus size={13} /> Add New Customer
              </button>
            )}
          </div>

          {/* Inline new customer */}
          {showNewCustomer && (
            <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50 space-y-3">
              <p className="text-gray-700" style={{ fontSize: "0.875rem", fontWeight: 700 }}>New Customer</p>
              <div className="space-y-3">
                <div>
                  <label className="block mb-1 text-gray-500" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>Name</label>
                  <input value={newName} onChange={e => setNewName(e.target.value)} className={inputClass} style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1 text-gray-500" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>Mobile</label>
                  <input value={newMobile} onChange={e => setNewMobile(e.target.value)} type="tel" className={inputClass} style={inputStyle} />
                </div>
              </div>
              <div>
                <p className="mb-2 text-gray-600" style={{ fontSize: "0.75rem", fontWeight: 600 }}>Top / Kurti / Blouse</p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                  {topFields.map(f => (
                    <div key={f.key}>
                      <label className="block mb-0.5 text-gray-400" style={{ fontSize: "0.625rem", fontWeight: 500 }}>{f.label}</label>
                      <input value={newTop[f.key]} onChange={e => setNewTop(p => ({ ...p, [f.key]: e.target.value }))} className={inputClass} style={inputStyle} />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-gray-600" style={{ fontSize: "0.75rem", fontWeight: 600 }}>Bottom / Pant / Salwar</p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                  {bottomFields.map(f => (
                    <div key={f.key}>
                      <label className="block mb-0.5 text-gray-400" style={{ fontSize: "0.625rem", fontWeight: 500 }}>{f.label}</label>
                      <input value={newBottom[f.key]} onChange={e => setNewBottom(p => ({ ...p, [f.key]: e.target.value }))} className={inputClass} style={inputStyle} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <button onClick={() => setShowNewCustomer(false)} className="px-4 py-2.5 text-gray-500 border border-gray-200 rounded-lg hover:bg-white transition-all" style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Cancel</button>
                <button onClick={handleSaveNewCustomer} disabled={!newName.trim()} className="px-4 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all disabled:opacity-40" style={{ fontSize: "0.8125rem", fontWeight: 600 }}>Save Customer</button>
              </div>
            </div>
          )}

          {/* Order title */}
          <div>
            <label className="block mb-1.5 text-gray-600" style={labelStyle}>Order Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. Silk Kurti" />
          </div>

          {/* Delivery & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-1.5 text-gray-600" style={labelStyle}>Delivery Date</label>
              <input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} className={inputClass} style={inputStyle} />
            </div>
            <div>
              <label className="block mb-1.5 text-gray-600" style={labelStyle}>Status</label>
              <select value={status} onChange={e => setStatus(e.target.value as Order["status"])} className={inputClass} style={inputStyle}>
                <option value="in-progress">In Progress</option>
                <option value="ready">Ready</option>
                <option value="delivered">Delivered</option>
              </select>
            </div>
          </div>

          {/* Assign */}
          <div>
            <label className="block mb-1.5 text-gray-600" style={labelStyle}>Assign To</label>
            <select value={assignedTo} onChange={e => setAssignedTo(e.target.value)} className={inputClass} style={inputStyle}>
              <option value="">Unassigned</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
              ))}
            </select>
          </div>

          {/* Comment */}
          <div>
            <label className="block mb-1.5 text-gray-600" style={labelStyle}>Design / Comment</label>
            <textarea value={comment} onChange={e => setComment(e.target.value)} className={`${inputClass} resize-none`} style={inputStyle} rows={2} placeholder="Notes about the order..." />
          </div>

          {/* Payment */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-gray-500 shrink-0 px-1" style={{ fontSize: "0.75rem", fontWeight: 600 }}>Payment</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block mb-1 text-gray-500" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>Total (₹)</label>
                <input type="number" value={totalAmount} onChange={e => setTotalAmount(e.target.value)} className={inputClass} style={inputStyle} placeholder="0" />
              </div>
              <div>
                <label className="block mb-1 text-gray-500" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>Paid (₹)</label>
                <input type="number" value={paidAmount} onChange={e => setPaidAmount(e.target.value)} className={inputClass} style={inputStyle} placeholder="0" />
              </div>
              <div>
                <label className="block mb-1 text-gray-500" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>Remaining</label>
                <div className={`flex items-center ${inputClass} bg-gray-100 cursor-default ${remaining > 0 ? "text-red-500" : "text-emerald-600"}`} style={{ ...inputStyle, fontWeight: 600 }}>
                  ₹{remaining.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-5 py-4 flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-3 text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all" style={{ fontSize: "0.875rem", fontWeight: 500 }}>
            Cancel
          </button>
          <button onClick={handleSaveOrder} disabled={!customerId || !title.trim()} className="flex-1 px-4 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 active:scale-[0.98] transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
            {order ? "Update Order" : "Save Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
