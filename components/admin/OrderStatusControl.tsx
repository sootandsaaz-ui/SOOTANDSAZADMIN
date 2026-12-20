"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NEXT_STATUS, type OrderStatus } from "@/lib/constants";

const LABEL: Partial<Record<OrderStatus, string>> = {
  paid: "✓ Payment received",
  processing: "Mark as packed",
  shipped: "Mark as shipped",
  delivered: "Mark as delivered",
  cancelled: "Cancel order",
};

/** Buttons for the next allowed steps of an order (paid → processing → shipped → delivered, or cancel). */
export default function OrderStatusControl({ id, status, directPayment, offline }: { id: string; status: OrderStatus; directPayment?: boolean; offline?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  // Older WhatsApp bookings are paid directly, so the admin confirms the payment. Razorpay orders do this by themselves.
  const next: OrderStatus[] = [...(directPayment && status === "pending" ? (["paid"] as const) : []), ...(NEXT_STATUS[status] ?? [])];

  const move = async (to: OrderStatus) => {
    if (to === "paid" && !window.confirm("Mark payment received?\n\nOnly do this once the money is in your account. The items will be taken out of stock.")) return;
    if (to === "cancelled") {
      const paid = status === "paid" || status === "processing";
      const msg = paid
        ? "Cancel this paid order?\n\nIts items go back into stock. Remember to refund the customer from the Razorpay dashboard."
        : "Cancel this unpaid order?";
      if (!window.confirm(msg)) return;
    }
    setBusy(to);
    setError("");
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: to }),
    });
    setBusy("");
    if (res.ok) router.refresh();
    else setError((await res.json().catch(() => ({}))).error ?? "Couldn't update the order");
  };

  // Website customers get an email (and WhatsApp, if set up) at each of these steps.
  const tells = !offline && next.some((s) => s === "processing" || s === "shipped" || s === "delivered");

  if (!next.length) return <p className="muted small">No further steps for a {status} order.</p>;

  return (
    <div className="form">
      <div className="row">
        {next.map((to) => (
          <button key={to} type="button" className={to === "cancelled" ? "btn btn-light danger" : "btn"} onClick={() => move(to)} disabled={!!busy}>
            {busy === to ? "Saving…" : (LABEL[to] ?? to)}
          </button>
        ))}
      </div>
      {tells && <p className="muted small">The customer is told automatically.</p>}
      {error && <p className="error small">{error}</p>}
    </div>
  );
}
