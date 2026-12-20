"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export interface SaleProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  sizes: string[];
  image?: string;
  category: string;
}

interface Line {
  productId: string;
  size: string;
  qty: number;
  price: number;
}

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

export default function OfflineSaleForm({ products }: { products: SaleProduct[] }) {
  const router = useRouter();
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const [lines, setLines] = useState<Line[]>([]);
  const [search, setSearch] = useState("");
  const [customer, setCustomer] = useState({ name: "", phone: "", email: "", city: "" });
  const [method, setMethod] = useState("cash");
  const [discount, setDiscount] = useState(0);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ id: string; orderNumber: string; warnings: string[] } | null>(null);

  const matches = search.trim()
    ? products.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 8)
    : [];

  const add = (p: SaleProduct) => {
    setLines((l) => [...l, { productId: p.id, size: p.sizes.length === 1 ? p.sizes[0] : "", qty: 1, price: p.price }]);
    setSearch("");
  };
  const patch = (i: number, p: Partial<Line>) => setLines((l) => l.map((x, j) => (j === i ? { ...x, ...p } : x)));

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const total = Math.max(0, subtotal - discount);

  const submit = async () => {
    setError("");
    if (!lines.length) return setError("Add at least one product");
    const missingSize = lines.find((l) => byId.get(l.productId)!.sizes.length > 1 && !l.size);
    if (missingSize) return setError(`Choose a size for ${byId.get(missingSize.productId)!.name}`);
    setBusy(true);
    const res = await fetch("/api/admin/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: lines, customer, paymentMethod: method, discount, note, date }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(j.error ?? "Could not save the sale");
    setDone(j);
    router.refresh();
  };

  if (done) {
    return (
      <div className="card-box sale-done">
        <h2>✓ Sale {done.orderNumber} recorded</h2>
        <p className="muted">Stock has been updated and the sale is counted in your dashboard.</p>
        {done.warnings.length > 0 && (
          <ul className="error small">
            {done.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        )}
        <div className="row">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setDone(null);
              setLines([]);
              setCustomer({ name: "", phone: "", email: "", city: "" });
              setDiscount(0);
              setNote("");
            }}
          >
            Record another sale
          </button>
          <a href={`/admin/orders/${done.id}`} className="btn btn-light">
            View sale
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="sale-grid">
      <section className="card-box">
        <h2>Products sold</h2>
        <div className="product-search">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products by name or category…" aria-label="Search products" />
          {matches.length > 0 && (
            <ul className="search-results">
              {matches.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => add(p)}>
                    {p.image ? <img src={p.image} alt="" /> : <span className="img-placeholder thumb">{p.name[0]}</span>}
                    <span className="grow">
                      <strong>{p.name}</strong>
                      <span className="muted small">
                        {p.category} · {inr(p.price)} · {p.stock} in stock
                      </span>
                    </span>
                    <span className="link">Add</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length ? (
          <table className="table sale-lines">
            <thead>
              <tr>
                <th>Product</th>
                <th>Size</th>
                <th>Qty</th>
                <th>Price each</th>
                <th>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l, i) => {
                const p = byId.get(l.productId)!;
                return (
                  <tr key={i}>
                    <td>
                      <strong>{p.name}</strong>
                      <div className={l.qty > p.stock ? "error small" : "muted small"}>{p.stock} in stock</div>
                    </td>
                    <td>
                      {p.sizes.length ? (
                        <select value={l.size} onChange={(e) => patch(i, { size: e.target.value })}>
                          <option value="">—</option>
                          {p.sizes.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="muted">Free</span>
                      )}
                    </td>
                    <td>
                      <input type="number" min={1} value={l.qty} onChange={(e) => patch(i, { qty: Math.max(1, Number(e.target.value)) })} className="num" />
                    </td>
                    <td>
                      <input type="number" min={0} value={l.price} onChange={(e) => patch(i, { price: Math.max(0, Number(e.target.value)) })} className="num" />
                    </td>
                    <td>{inr(l.price * l.qty)}</td>
                    <td>
                      <button type="button" className="link danger" onClick={() => setLines((x) => x.filter((_, j) => j !== i))} aria-label="Remove line">
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="muted">Search above and add the products you sold. You can change the price on each line (e.g. exhibition pricing).</p>
        )}
      </section>

      <aside className="card-box form">
        <h2>Sale details</h2>
        <label>
          Date
          <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          Paid by
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>
          Customer name <span className="muted small">(optional)</span>
          <input value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder="Walk-in customer" />
        </label>
        <label>
          Phone <span className="muted small">(optional, links repeat buyers)</span>
          <input value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} inputMode="numeric" />
        </label>
        <label>
          City <span className="muted small">(optional)</span>
          <input value={customer.city} onChange={(e) => setCustomer({ ...customer, city: e.target.value })} />
        </label>
        <label>
          Discount (₹)
          <input type="number" min={0} value={discount} onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))} />
        </label>
        <label>
          Note <span className="muted small">(optional)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Jodhpur pop-up, stall 12" />
        </label>
        <div className="sum-row">
          <span>Subtotal</span>
          <span>{inr(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="sum-row discount-row">
            <span>Discount</span>
            <span>−{inr(Math.min(discount, subtotal))}</span>
          </div>
        )}
        <div className="sum-row total">
          <span>Total received</span>
          <span>{inr(total)}</span>
        </div>
        {error && <p className="error">{error}</p>}
        <button type="button" className="btn btn-lg btn-block" onClick={submit} disabled={busy}>
          {busy ? "Saving…" : "Record sale"}
        </button>
      </aside>
    </div>
  );
}
