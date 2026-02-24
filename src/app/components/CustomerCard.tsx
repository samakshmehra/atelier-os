import React, { useState } from "react";
import { Pencil, Trash2, ChevronDown, ChevronUp, Copy, Check, Phone } from "lucide-react";
import type { Customer, Order } from "./store";

interface Props {
  customer: Customer;
  lastOrder?: Order;
  onEdit: (c: Customer) => void;
  onDelete: (id: string) => void;
}

const topLabels: { key: keyof Customer["topMeasurements"]; label: string }[] = [
  { key: "length", label: "Length" }, { key: "chest", label: "Chest" },
  { key: "upperChest", label: "Upper Chest" }, { key: "waist", label: "Waist" },
  { key: "hip", label: "Hip" }, { key: "sleeveLength", label: "Sleeve Len" },
  { key: "armhole", label: "Armhole" }, { key: "tira", label: "Tira" },
  { key: "neckDepthFront", label: "Neck (F)" }, { key: "backNeckDepth", label: "Back Neck" },
];

const bottomLabels: { key: keyof Customer["bottomMeasurements"]; label: string }[] = [
  { key: "pantLength", label: "Pant Len" }, { key: "mori", label: "Mori" },
  { key: "knee", label: "Knee" }, { key: "thigh", label: "Thigh" },
  { key: "pantWaist", label: "Pant Waist" }, { key: "pantHipLeft", label: "Hip Left" },
  { key: "pantHipRight", label: "Hip Right" },
];

function getShareText(customer: Customer): string {
  const topText = topLabels.map(f => `${f.label}: ${customer.topMeasurements[f.key] || "-"}`).join("\n");
  const bottomText = bottomLabels.map(f => `${f.label}: ${customer.bottomMeasurements[f.key] || "-"}`).join("\n");
  return `${customer.name}\nMobile: ${customer.mobile}\n\n--- Top / Kurti / Blouse ---\n${topText}\n\n--- Bottom / Pant / Salwar ---\n${bottomText}`;
}

function getInitials(name: string) {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

const avatarColors = [
  "bg-blue-100 text-blue-700", "bg-purple-100 text-purple-700",
  "bg-pink-100 text-pink-700", "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700", "bg-rose-100 text-rose-700",
  "bg-cyan-100 text-cyan-700", "bg-indigo-100 text-indigo-700",
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

export function CustomerCard({ customer, lastOrder, onEdit, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleCopy = () => {
    const text = getShareText(customer);
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    try { document.execCommand("copy"); } catch {}
    document.body.removeChild(textarea);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100/80 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-4">
        {/* Top row */}
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${getAvatarColor(customer.name)}`}>
            <span style={{ fontSize: "0.75rem", fontWeight: 700 }}>{getInitials(customer.name)}</span>
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-gray-900 block truncate" style={{ fontSize: "0.875rem", fontWeight: 600 }}>{customer.name}</span>
            <div className="flex items-center gap-1 mt-0.5">
              <Phone size={10} className="text-gray-400" />
              <span className="text-gray-400" style={{ fontSize: "0.75rem" }}>{customer.mobile}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={handleCopy}
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border transition-all ${
                copied ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "text-gray-500 bg-white border-gray-200 hover:bg-gray-50"
              }`}
              style={{ fontSize: "0.6875rem", fontWeight: 500 }}
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button onClick={() => onEdit(customer)} className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all">
              <Pencil size={13} />
            </button>
            {!showDeleteConfirm ? (
              <button onClick={() => setShowDeleteConfirm(true)} className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                <Trash2 size={13} />
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button onClick={() => { onDelete(customer.id); setShowDeleteConfirm(false); }} className="px-2 py-1 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-all" style={{ fontSize: "0.625rem", fontWeight: 600 }}>
                  Delete
                </button>
                <button onClick={() => setShowDeleteConfirm(false)} className="px-2 py-1 text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all" style={{ fontSize: "0.625rem", fontWeight: 500 }}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Measurements toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 mt-3 text-gray-500 hover:text-gray-700 transition-colors"
          style={{ fontSize: "0.75rem", fontWeight: 500 }}
        >
          <div className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors ${expanded ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-500"}`}>
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </div>
          Measurements
        </button>

        {expanded && (
          <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-0">
            <div>
              <p className="text-gray-700 mb-1.5 pb-1 border-b border-gray-100" style={{ fontSize: "0.6875rem", fontWeight: 700 }}>Top / Kurti / Blouse</p>
              {topLabels.map(f => (
                <div key={f.key} className="flex justify-between py-[3px]">
                  <span className="text-gray-400" style={{ fontSize: "0.6875rem" }}>{f.label}</span>
                  <span className="text-gray-700 tabular-nums" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>{customer.topMeasurements[f.key] || "-"}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="text-gray-700 mb-1.5 pb-1 border-b border-gray-100" style={{ fontSize: "0.6875rem", fontWeight: 700 }}>Bottom / Pant / Salwar</p>
              {bottomLabels.map(f => (
                <div key={f.key} className="flex justify-between py-[3px]">
                  <span className="text-gray-400" style={{ fontSize: "0.6875rem" }}>{f.label}</span>
                  <span className="text-gray-700 tabular-nums" style={{ fontSize: "0.6875rem", fontWeight: 500 }}>{customer.bottomMeasurements[f.key] || "-"}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Last order */}
        {lastOrder && (
          <div className="mt-3 pt-2.5 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                <span className="text-gray-400" style={{ fontSize: "0.6875rem" }}>Last: <span className="text-gray-600" style={{ fontWeight: 500 }}>{lastOrder.title}</span></span>
              </div>
              <span className="text-gray-400" style={{ fontSize: "0.6875rem" }}>{lastOrder.deliveryDate}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}