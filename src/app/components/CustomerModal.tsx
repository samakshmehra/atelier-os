import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import type { Customer } from "./store";
import { emptyTopMeasurements, emptyBottomMeasurements } from "./store";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: Omit<Customer, "id"> | Customer) => void;
  customer?: Customer | null;
}

const topFields: { key: keyof Customer["topMeasurements"]; label: string }[] = [
  { key: "length", label: "Length" }, { key: "chest", label: "Chest" },
  { key: "upperChest", label: "Upper Chest" }, { key: "waist", label: "Waist" },
  { key: "hip", label: "Hip" }, { key: "sleeveLength", label: "Sleeve Length" },
  { key: "armhole", label: "Armhole" }, { key: "tira", label: "Tira" },
  { key: "neckDepthFront", label: "Neck Depth (F)" }, { key: "backNeckDepth", label: "Back Neck Depth" },
];

const bottomFields: { key: keyof Customer["bottomMeasurements"]; label: string }[] = [
  { key: "pantLength", label: "Pant Length" }, { key: "mori", label: "Mori" },
  { key: "knee", label: "Knee" }, { key: "thigh", label: "Thigh" },
  { key: "pantWaist", label: "Pant Waist" }, { key: "pantHipLeft", label: "Pant Hip Left" },
  { key: "pantHipRight", label: "Pant Hip Right" },
];

export function CustomerModal({ open, onClose, onSave, customer }: Props) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [top, setTop] = useState(emptyTopMeasurements());
  const [bottom, setBottom] = useState(emptyBottomMeasurements());

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setMobile(customer.mobile);
      setTop({ ...customer.topMeasurements });
      setBottom({ ...customer.bottomMeasurements });
    } else {
      setName(""); setMobile("");
      setTop(emptyTopMeasurements());
      setBottom(emptyBottomMeasurements());
    }
  }, [customer, open]);

  if (!open) return null;

  const handleSave = () => {
    const data = { name, mobile, topMeasurements: top, bottomMeasurements: bottom };
    if (customer) onSave({ ...data, id: customer.id });
    else onSave(data);
    onClose();
  };

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2.5 bg-gray-50/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 transition-all";
  const inputStyle = { fontSize: "0.875rem" };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-2xl animate-in slide-in-from-bottom-4 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
        {/* Drag handle (mobile) */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-9 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm flex items-center justify-between px-5 py-3.5 border-b border-gray-100 z-10">
          <span className="text-gray-900" style={{ fontSize: "1.0625rem", fontWeight: 700 }}>{customer ? "Edit Customer" : "New Customer"}</span>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-all">
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-5 space-y-5">
          <div className="space-y-3">
            <div>
              <label className="block mb-1.5 text-gray-600" style={{ fontSize: "0.75rem", fontWeight: 600 }}>Name</label>
              <input value={name} onChange={e => setName(e.target.value)} className={inputClass} style={inputStyle} placeholder="Customer name" />
            </div>
            <div>
              <label className="block mb-1.5 text-gray-600" style={{ fontSize: "0.75rem", fontWeight: 600 }}>Mobile Number</label>
              <input value={mobile} onChange={e => setMobile(e.target.value)} type="tel" className={inputClass} style={inputStyle} placeholder="Phone number" />
            </div>
          </div>

          {/* Top measurements */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-gray-500 shrink-0 px-1" style={{ fontSize: "0.75rem", fontWeight: 600 }}>Top / Kurti / Blouse</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-3">
              {topFields.map(f => (
                <div key={f.key}>
                  <label className="block mb-1 text-gray-400" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>{f.label}</label>
                  <input value={top[f.key]} onChange={e => setTop(p => ({ ...p, [f.key]: e.target.value }))} className={inputClass} style={inputStyle} />
                </div>
              ))}
            </div>
          </div>

          {/* Bottom measurements */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-gray-500 shrink-0 px-1" style={{ fontSize: "0.75rem", fontWeight: 600 }}>Bottom / Pant / Salwar</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-3">
              {bottomFields.map(f => (
                <div key={f.key}>
                  <label className="block mb-1 text-gray-400" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>{f.label}</label>
                  <input value={bottom[f.key]} onChange={e => setBottom(p => ({ ...p, [f.key]: e.target.value }))} className={inputClass} style={inputStyle} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-5 py-4 flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-3 text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all" style={{ fontSize: "0.875rem", fontWeight: 500 }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={!name.trim()} className="flex-1 px-4 py-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 active:scale-[0.98] transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed" style={{ fontSize: "0.875rem", fontWeight: 600 }}>
            {customer ? "Update" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
