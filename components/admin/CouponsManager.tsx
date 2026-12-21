"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Select from "./Select";

export interface CouponRow {
  id: string;
  code: string;
  type: "percent" | "flat";
  value: number;
  minOrder: number;
  maxDiscount: number;
  usageLimit: number;
  used: number;
  startsAt: string;
  expiresAt: string;
  active: boolean;
  note: string;
}

const EMPTY: Omit<CouponRow, "id" | "used"> = { code: "", type: "percent", value: 10, minOrder: 0, maxDiscount: 0, usageLimit: 0, startsAt: "", expiresAt: "", active: true, note: "" };
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function status(c: CouponRow) {
  const now = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  if (!c.active) return { t: "Off", cls: "status-cancelled" };
  if (c.expiresAt && c.expiresAt < now) return { t: "Expired", cls: "status-cancelled" };
  if (c.startsAt && c.startsAt > now) return { t: "Scheduled", cls: "status-pending" };
  if (c.usageLimit && c.used >= c.usageLimit) return { t: "Used up", cls: "status-cancelled" };
  return { t: "Live", cls: "status-paid" };
}

export default function CouponsManager({ initial }: { initial: CouponRow[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<(Omit<CouponRow, "id" | "used"> & { id?: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (p: Partial<CouponRow>) => setEditing((e) => (e ? { ...e, ...p } : e));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    const res = await fetch(editing.id ? `/api/admin/coupons/${editing.id}` : "/api/admin/coupons", {
      method: editing.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(j.error ?? "Could not save");
    setEditing(null);
    router.refresh();
  };

  const remove = async (c: CouponRow) => {
    if (!window.confirm(`Delete ${c.code}? Customers won't be able to use it any more.`)) return;
    await fetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <>
      {editing ? (
        <form className="form card-box" onSubmit={save}>
          <h2>{editing.id ? `Edit ${editing.code}` : "New discount code"}</h2>
          <div className="form-grid">
            <label>
              Code <span className="muted small">(what customers type)</span>
              <input value={editing.code} onChange={(e) => set({ code: e.target.value.toUpperCase().replace(/\s/g, "") })} placeholder="DIWALI15" required />
            </label>
            <label>
              Discount
              <div className="row nowrap">
                <Select
                  aria-label="Discount type"
                  value={editing.type}
                  onChange={(v) => set({ type: v as "percent" | "flat" })}
                  options={[
                    { value: "percent", label: "% off" },
                    { value: "flat", label: "₹ off" },
                  ]}
                />
                <input type="number" min={1} max={editing.type === "percent" ? 90 : undefined} value={editing.value} onChange={(e) => set({ value: Number(e.target.value) })} required />
              </div>
            </label>
            <label>
              Minimum order (₹) <span className="muted small">(0 = none)</span>
              <input type="number" min={0} value={editing.minOrder} onChange={(e) => set({ minOrder: Number(e.target.value) })} />
            </label>
            {editing.type === "percent" && (
              <label>
                Maximum discount (₹) <span className="muted small">(0 = no cap)</span>
                <input type="number" min={0} value={editing.maxDiscount} onChange={(e) => set({ maxDiscount: Number(e.target.value) })} />
              </label>
            )}
            <label>
              Total uses allowed <span className="muted small">(0 = unlimited)</span>
              <input type="number" min={0} value={editing.usageLimit} onChange={(e) => set({ usageLimit: Number(e.target.value) })} />
            </label>
            <label>
              Starts <span className="muted small">(optional)</span>
              <input type="date" value={editing.startsAt} onChange={(e) => set({ startsAt: e.target.value })} />
            </label>
            <label>
              Expires after <span className="muted small">(optional)</span>
              <input type="date" value={editing.expiresAt} onChange={(e) => set({ expiresAt: e.target.value })} />
            </label>
            <label className="wide">
              Note for yourself <span className="muted small">(not shown to customers)</span>
              <input value={editing.note} onChange={(e) => set({ note: e.target.value })} placeholder="Diwali Instagram campaign" />
            </label>
            <label className="check">
              <input type="checkbox" checked={editing.active} onChange={(e) => set({ active: e.target.checked })} /> Active
            </label>
          </div>
          {error && <p className="error">{error}</p>}
          <div className="row">
            <button className="btn" disabled={busy}>
              {busy ? "Saving…" : "Save code"}
            </button>
            <button type="button" className="btn btn-light" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button type="button" className="btn" onClick={() => setEditing({ ...EMPTY })}>
          + New discount code
        </button>
      )}

      <div className="card-box" style={{ marginTop: 20 }}>
        {initial.length ? (
          <table className="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Rules</th>
                <th>Used</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {initial.map((c) => {
                const st = status(c);
                return (
                  <tr key={c.id}>
                    <td>
                      <strong className="code-tag">{c.code}</strong>
                      {c.note && <div className="muted small">{c.note}</div>}
                    </td>
                    <td>{c.type === "percent" ? `${c.value}%${c.maxDiscount ? ` (max ${inr(c.maxDiscount)})` : ""}` : inr(c.value)}</td>
                    <td className="small">
                      {c.minOrder ? `Min ${inr(c.minOrder)}` : "No minimum"}
                      {c.expiresAt && <div className="muted">Until {new Date(c.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>}
                    </td>
                    <td>
                      {c.used}
                      {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                    </td>
                    <td>
                      <span className={`status ${st.cls}`}>{st.t}</span>
                    </td>
                    <td className="row nowrap">
                      <button type="button" className="link" onClick={() => setEditing({ ...c })}>
                        Edit
                      </button>
                      <button type="button" className="link danger" onClick={() => remove(c)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="muted">No discount codes yet. Create one to run an offer, e.g. 15% off for Diwali.</p>
        )}
      </div>
    </>
  );
}
