"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Confirmation = { email?: string | null; whatsapp?: string | null };
const TEXT: Record<string, string> = { sent: "✓ Sent", failed: "✗ Not delivered", off: "Not set up yet" };

/** Shows whether the customer got their email and WhatsApp confirmation, with a button to send them again. */
export default function OrderConfirmation({ id, confirmation }: { id: string; confirmation?: Confirmation }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async () => {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/admin/orders/${id}/notify`, { method: "POST" }).catch(() => null);
    setBusy(false);
    if (res?.ok) router.refresh();
    else setError((await res?.json().catch(() => null))?.error ?? "Couldn't send it");
  };

  return (
    <section className="card-box">
      <h2>Order confirmation</h2>
      <p className="small">
        Email: {TEXT[confirmation?.email ?? ""] ?? "Not sent"}
        <br />
        WhatsApp: {TEXT[confirmation?.whatsapp ?? ""] ?? "Not sent"}
      </p>
      <button type="button" className="btn btn-light" onClick={send} disabled={busy}>
        {busy ? "Sending…" : "Send to customer again"}
      </button>
      {error && <p className="error small">{error}</p>}
    </section>
  );
}
