"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/format";
import type { Message } from "@/lib/types";

const TEXT: Record<string, string> = { sent: "✓ sent", failed: "✗ not delivered", off: "not set up yet" };

/** What the customer has been told at each step so far, with a button to send a message again. */
export default function OrderMessages({ id, steps, whatsappLink }: { id: string; steps: { stage: string; label: string; message?: Message }[]; whatsappLink?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const send = async (stage: string) => {
    setBusy(stage);
    setError("");
    const res = await fetch(`/api/admin/orders/${id}/notify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stage }) }).catch(() => null);
    setBusy("");
    if (res?.ok) router.refresh();
    else setError((await res?.json().catch(() => null))?.error ?? "Couldn't send it");
  };

  return (
    <section className="card-box">
      <h2>Messages to the customer</h2>
      <ul className="plain messages">
        {steps.map(({ stage, label, message: m }) => (
          <li key={stage}>
            <span>
              <strong>{label}</strong>
              <span className="muted small">
                Email: {TEXT[m?.email ?? ""] ?? "not sent"}
                <br />
                WhatsApp: {TEXT[m?.whatsapp ?? ""] ?? "not sent"}
                {m?.at && (
                  <>
                    <br />
                    {formatDate(m.at)}
                  </>
                )}
              </span>
            </span>
            <button type="button" className="act" onClick={() => send(stage)} disabled={!!busy}>
              {busy === stage ? "Sending…" : m ? "Send again" : "Send"}
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="error small">{error}</p>}
      {whatsappLink && (
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-light">
          Send WhatsApp yourself
        </a>
      )}
    </section>
  );
}
