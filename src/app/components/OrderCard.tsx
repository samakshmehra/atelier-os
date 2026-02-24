import React, { useState, useRef, useEffect } from "react";
import { Pencil, ArrowRight, MessageCircle, Copy, Check, UserCheck, ChevronDown, Calendar } from "lucide-react";
import type { Order, Customer } from "./store";
import { useAppState } from "./store";

interface Props {
  order: Order;
  customer?: Customer;
  onEdit: (o: Order) => void;
  onStatusUpdate: (o: Order) => void;
}

const statusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  "in-progress": { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-400", label: "In Progress" },
  "ready": { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-400", label: "Ready" },
  "delivered": { bg: "bg-gray-100", text: "text-gray-500", dot: "bg-gray-400", label: "Delivered" },
};

const nextStatus: Record<string, Order["status"]> = { "in-progress": "ready", "ready": "delivered" };
const nextLabel: Record<string, string> = { "in-progress": "Mark Ready", "ready": "Mark Delivered" };

/*
  TAILOR SHARE TEXT (In Progress) — for the team
  Includes: customer name, measurements, design/description
  Does NOT include: phone number, money/payment info
*/
function getTailorText(order: Order, customer: Customer): string {
  const topLines = [
    ["Length", customer.topMeasurements.length], ["Chest", customer.topMeasurements.chest],
    ["Upper Chest", customer.topMeasurements.upperChest], ["Waist", customer.topMeasurements.waist],
    ["Hip", customer.topMeasurements.hip], ["Sleeve Len", customer.topMeasurements.sleeveLength],
    ["Armhole", customer.topMeasurements.armhole], ["Tira", customer.topMeasurements.tira],
    ["Neck (F)", customer.topMeasurements.neckDepthFront], ["Back Neck", customer.topMeasurements.backNeckDepth],
  ];
  const bottomLines = [
    ["Pant Len", customer.bottomMeasurements.pantLength], ["Mori", customer.bottomMeasurements.mori],
    ["Knee", customer.bottomMeasurements.knee], ["Thigh", customer.bottomMeasurements.thigh],
    ["Pant Waist", customer.bottomMeasurements.pantWaist], ["Hip Left", customer.bottomMeasurements.pantHipLeft],
    ["Hip Right", customer.bottomMeasurements.pantHipRight],
  ];
  const top = topLines.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`).join("\n");
  const bottom = bottomLines.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`).join("\n");

  let text = `*Customer:* ${customer.name}\n*Order:* ${order.title}\n*Delivery:* ${order.deliveryDate}`;
  if (order.comment) text += `\n*Design:* ${order.comment}`;
  if (top) text += `\n\n--- Top / Kurti / Blouse ---\n${top}`;
  if (bottom) text += `\n\n--- Bottom / Pant / Salwar ---\n${bottom}`;
  return text;
}

/*
  CUSTOMER SHARE TEXT (Ready) — for the customer
  Includes: order name, pickup info, payment details
*/
function getCustomerWhatsAppMessage(order: Order, customer: Customer): string {
  const remaining = Math.max(0, order.totalAmount - order.paidAmount);
  const paymentLine = remaining > 0
    ? `\n\n*Payment Details:*\nTotal: ₹${order.totalAmount.toLocaleString()}\nPaid: ₹${order.paidAmount.toLocaleString()}\nRemaining: ₹${remaining.toLocaleString()}`
    : `\n\n*Payment:* Fully paid ✓`;

  return `Hi ${customer.name}!\n\nThis is from *Tusharikas*.\n\nYour *${order.title}* is now *ready* for pickup! 🎉\n\nPlease collect it by *${order.deliveryDate}*.${paymentLine}\n\nThank you for choosing Tusharikas! 🙏`;
}

function getInitials(name: string) {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

function copyText(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try { document.execCommand("copy"); } catch {}
  document.body.removeChild(textarea);
}

export function OrderCard({ order, customer, onEdit, onStatusUpdate }: Props) {
  const { employees, updateOrder } = useAppState();
  const [copied, setCopied] = useState(false);
  const [showAssignMenu, setShowAssignMenu] = useState(false);
  const assignRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showAssignMenu) return;
    const handler = (e: MouseEvent) => {
      if (assignRef.current && !assignRef.current.contains(e.target as Node)) setShowAssignMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showAssignMenu]);

  /* Copy details for tailor */
  const handleCopyDetails = () => {
    if (!customer) return;
    copyText(getTailorText(order, customer));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  /* WhatsApp the assigned tailor with order + measurements */
  const handleShareWithTailor = () => {
    if (!customer) return;
    const text = getTailorText(order, customer);
    const emp = employees.find(e => e.id === order.assignedTo);
    if (emp?.phone) {
      const phone = emp.phone.replace(/\D/g, "");
      const fullPhone = phone.startsWith("91") ? phone : `91${phone}`;
      window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(text)}`, "_blank");
    } else {
      // no assigned tailor or no phone — open generic WhatsApp
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    }
  };

  /* WhatsApp the customer (Ready tab) */
  const handleWhatsAppCustomer = () => {
    if (!customer) return;
    const msg = getCustomerWhatsAppMessage(order, customer);
    const phone = customer.mobile.replace(/\D/g, "");
    const fullPhone = phone.startsWith("91") ? phone : `91${phone}`;
    window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleUpdateStatus = () => {
    const next = nextStatus[order.status];
    if (next) onStatusUpdate({ ...order, status: next });
  };

  const handleAssign = (employeeId: string | undefined) => {
    updateOrder({ ...order, assignedTo: employeeId });
    setShowAssignMenu(false);
  };

  const assignedEmployee = employees.find(e => e.id === order.assignedTo);
  const sc = statusConfig[order.status];
  const remaining = Math.max(0, order.totalAmount - order.paidAmount);
  const isOverdue = new Date(order.deliveryDate) < new Date();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100/80 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
            <span className="text-gray-500" style={{ fontSize: "0.6875rem", fontWeight: 700 }}>{customer ? getInitials(customer.name) : "?"}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-900 truncate" style={{ fontSize: "0.875rem", fontWeight: 600 }}>{customer?.name || "Unknown"}</span>
              <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${sc.bg} ${sc.text} shrink-0`} style={{ fontSize: "0.5625rem", fontWeight: 600 }}>
                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                {sc.label}
              </span>
            </div>
            <p className="text-gray-600 mt-0.5 truncate" style={{ fontSize: "0.8125rem" }}>{order.title}</p>
          </div>
        </div>

        {/* Info chips */}
        <div className="flex items-center flex-wrap gap-2 mt-2.5 ml-[52px]">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${isOverdue && order.status !== "delivered" ? "bg-red-50 text-red-500" : "bg-gray-50 text-gray-500"}`} style={{ fontSize: "0.6875rem", fontWeight: isOverdue ? 600 : 400 }}>
            <Calendar size={11} /> {order.deliveryDate}
          </span>
          {assignedEmployee && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-600" style={{ fontSize: "0.6875rem" }}>
              <UserCheck size={11} /> {assignedEmployee.name}
            </span>
          )}
          {remaining > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-red-500" style={{ fontSize: "0.6875rem", fontWeight: 600 }}>
              Due ₹{remaining.toLocaleString()}
            </span>
          )}
        </div>

        {order.comment && (
          <p className="text-gray-400 mt-2 ml-[52px] italic" style={{ fontSize: "0.6875rem" }}>"{order.comment}"</p>
        )}

        {/* Payment strip */}
        <div className="flex items-center mt-3 ml-[52px] bg-gray-50 rounded-lg overflow-hidden">
          <div className="flex-1 px-3 py-2 text-center">
            <span className="text-gray-400 block" style={{ fontSize: "0.5625rem", fontWeight: 500 }}>Total</span>
            <span className="text-gray-700" style={{ fontSize: "0.75rem", fontWeight: 600 }}>₹{order.totalAmount.toLocaleString()}</span>
          </div>
          <div className="w-px h-7 bg-gray-200" />
          <div className="flex-1 px-3 py-2 text-center">
            <span className="text-gray-400 block" style={{ fontSize: "0.5625rem", fontWeight: 500 }}>Paid</span>
            <span className="text-emerald-600" style={{ fontSize: "0.75rem", fontWeight: 600 }}>₹{order.paidAmount.toLocaleString()}</span>
          </div>
          <div className="w-px h-7 bg-gray-200" />
          <div className="flex-1 px-3 py-2 text-center">
            <span className="text-gray-400 block" style={{ fontSize: "0.5625rem", fontWeight: 500 }}>Due</span>
            <span className={remaining > 0 ? "text-red-500" : "text-emerald-600"} style={{ fontSize: "0.75rem", fontWeight: 600 }}>
              {remaining > 0 ? `₹${remaining.toLocaleString()}` : "Paid ✓"}
            </span>
          </div>
        </div>
      </div>

      {/* Action bar */}
      <div className="flex items-center flex-wrap gap-1.5 px-4 py-2.5 border-t border-gray-100 bg-gray-50/60">

        {/* ===== IN PROGRESS: Copy Details + Assign + Share with Tailor ===== */}
        {order.status === "in-progress" && (
          <>
            <button
              onClick={handleCopyDetails}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                copied ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "text-gray-600 bg-white border border-gray-200 hover:bg-gray-50"
              }`}
              style={{ fontSize: "0.6875rem", fontWeight: 500 }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied!" : "Copy Details"}
            </button>

            <button
              onClick={handleShareWithTailor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-all"
              style={{ fontSize: "0.6875rem", fontWeight: 500 }}
            >
              <MessageCircle size={13} />
              {assignedEmployee ? `WhatsApp ${assignedEmployee.name}` : "Share Tailor"}
            </button>

            {/* Assign dropdown */}
            <div className="relative" ref={assignRef}>
              <button
                onClick={() => setShowAssignMenu(!showAssignMenu)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-all"
                style={{ fontSize: "0.6875rem", fontWeight: 500 }}
              >
                <UserCheck size={13} />
                {assignedEmployee ? "Reassign" : "Assign"}
                <ChevronDown size={10} />
              </button>
              {showAssignMenu && (
                <div className="absolute left-0 bottom-full mb-1 bg-white border border-gray-200 rounded-xl shadow-xl py-1 z-30 min-w-[180px]">
                  {employees.map(emp => (
                    <button
                      key={emp.id}
                      onClick={() => handleAssign(emp.id)}
                      className={`w-full flex items-center gap-2 px-3.5 py-2.5 hover:bg-gray-50 transition-colors ${order.assignedTo === emp.id ? "text-gray-900" : "text-gray-600"}`}
                      style={{ fontSize: "0.8125rem", fontWeight: order.assignedTo === emp.id ? 600 : 400 }}
                    >
                      {order.assignedTo === emp.id && <Check size={13} className="text-emerald-500" />}
                      <span className="flex-1 text-left">{emp.name}</span>
                      {emp.phone && <span className="text-gray-300" style={{ fontSize: "0.625rem" }}>{emp.phone}</span>}
                    </button>
                  ))}
                  {order.assignedTo && (
                    <button
                      onClick={() => handleAssign(undefined)}
                      className="w-full flex items-center gap-2 px-3.5 py-2.5 hover:bg-red-50 text-red-400 border-t border-gray-100 transition-colors"
                      style={{ fontSize: "0.8125rem" }}
                    >
                      Unassign
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {/* ===== READY: WhatsApp Customer with payment info ===== */}
        {order.status === "ready" && (
          <button
            onClick={handleWhatsAppCustomer}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-all"
            style={{ fontSize: "0.6875rem", fontWeight: 500 }}
          >
            <MessageCircle size={13} /> WhatsApp {customer?.name?.split(" ")[0]}
          </button>
        )}

        {/* ===== DELIVERED: No share buttons ===== */}

        {/* Edit button — all statuses */}
        <button
          onClick={() => onEdit(order)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 transition-all"
          style={{ fontSize: "0.6875rem", fontWeight: 500 }}
        >
          <Pencil size={13} /> Edit
        </button>

        {/* Status advance */}
        {order.status !== "delivered" && (
          <button
            onClick={handleUpdateStatus}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-800 active:scale-[0.97] transition-all ml-auto shadow-sm"
            style={{ fontSize: "0.6875rem", fontWeight: 600 }}
          >
            {nextLabel[order.status]} <ArrowRight size={12} />
          </button>
        )}
      </div>
    </div>
  );
}
