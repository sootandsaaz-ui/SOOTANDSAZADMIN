"use client";

import { useState } from "react";
import Link from "next/link";

interface Row {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  image?: string;
  active: boolean;
  sold30: number;
}

/** Stock for every product, with quick +/− and type-in updates (saved instantly). */
export default function StockTable({ rows: initial }: { rows: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const [q, setQ] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState("");

  const setStock = async (id: string, stock: number) => {
    stock = Math.max(0, Math.floor(stock));
    const before = rows.find((r) => r.id === id)?.stock;
    setRows((r) => r.map((x) => (x.id === id ? { ...x, stock } : x)));
    setSaving(id);
    setError("");
    const res = await fetch(`/api/admin/products/${id}/stock`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stock }) });
    setSaving(null);
    if (!res.ok) {
      setRows((r) => r.map((x) => (x.id === id ? { ...x, stock: before ?? x.stock } : x)));
      setError("Couldn't update stock. Please try again.");
    }
  };

  const shown = rows.filter(
    (r) =>
      (filter === "all" || (filter === "low" ? r.stock > 0 && r.stock <= 5 : r.stock === 0)) &&
      (!q.trim() || `${r.name} ${r.category}`.toLowerCase().includes(q.trim().toLowerCase())),
  );

  return (
    <>
      <div className="row stock-tools">
        <div className="chips" style={{ margin: 0 }}>
          {(["all", "low", "out"] as const).map((f) => (
            <button key={f} type="button" className={filter === f ? "chip is-active" : "chip"} onClick={() => setFilter(f)}>
              {f === "all" ? `All (${rows.length})` : f === "low" ? "Running low" : "Sold out"}
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="admin-search push-right" aria-label="Search stock" />
      </div>
      {error && <p className="error small">{error}</p>}
      <table className="table">
        <thead>
          <tr>
            <th></th>
            <th>Product</th>
            <th>Category</th>
            <th>Sold (30 d)</th>
            <th>In stock</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.id} className={r.active ? "" : "row-muted"}>
              <td>{r.image ? <img src={r.image} alt="" className="thumb" /> : <div className="img-placeholder thumb">{r.name[0]}</div>}</td>
              <td>
                <Link href={`/admin/products/${r.id}`}>{r.name}</Link>
                {!r.active && <span className="pill pill-offline">Hidden</span>}
              </td>
              <td className="muted">{r.category}</td>
              <td>{r.sold30}</td>
              <td>
                <div className={`stock-edit ${r.stock === 0 ? "is-out" : r.stock <= 5 ? "is-low" : ""}`}>
                  <button type="button" onClick={() => setStock(r.id, r.stock - 1)} disabled={r.stock === 0} aria-label={`One less ${r.name}`}>
                    −
                  </button>
                  <input
                    type="number"
                    min={0}
                    defaultValue={r.stock}
                    key={r.stock}
                    onBlur={(e) => Number(e.target.value) !== r.stock && setStock(r.id, Number(e.target.value))}
                    onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                    aria-label={`Stock for ${r.name}`}
                  />
                  <button type="button" onClick={() => setStock(r.id, r.stock + 1)} aria-label={`One more ${r.name}`}>
                    +
                  </button>
                  {saving === r.id && <span className="muted small">saving…</span>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!shown.length && <p className="muted">Nothing here.</p>}
    </>
  );
}
