"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MediaField from "./MediaField";

interface Row {
  id?: string;
  name: string;
  collection: string;
  image: string;
  active: boolean;
  products: number;
}

const GROUPS = [
  { key: "clothing", label: "Clothing" },
  { key: "jewellery", label: "Jewellery" },
  { key: "accessories", label: "Accessories" },
];

export default function CategoriesEditor({ initial }: { initial: Row[] }) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const patch = (i: number, p: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...p } : x)));
  /** Swap with the nearest row in the same collection (dir -1 = up, 1 = down). */
  const move = (i: number, dir: -1 | 1) =>
    setRows((r) => {
      let j = i + dir;
      while (j >= 0 && j < r.length && r[j].collection !== r[i].collection) j += dir;
      if (j < 0 || j >= r.length) return r;
      const next = [...r];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const save = async () => {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/categories", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categories: rows }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      setRows(json.categories);
      setMsg({ ok: true, text: "Saved. The menu, shop filters and home page are updated." });
      router.refresh();
    } else setMsg({ ok: false, text: json.error ?? "Could not save" });
  };

  return (
    <div className="storefront">
      {GROUPS.map((g) => {
        const inGroup = rows.map((r, i) => ({ r, i })).filter(({ r }) => r.collection === g.key);
        return (
          <section key={g.key} className="card-box">
            <div className="section-head">
              <h2>{g.label}</h2>
              <button type="button" className="btn btn-light btn-sm" onClick={() => setRows((r) => [...r, { name: "", collection: g.key, image: "", active: true, products: 0 }])}>
                + Add category
              </button>
            </div>
            {inGroup.length === 0 && <p className="muted small">No categories yet. {g.key === "accessories" ? "Add Bandanas, Scarves or Bags to show an Accessories menu in the shop." : ""}</p>}
            <ul className="cat-list">
              {inGroup.map(({ r, i }) => (
                <li key={r.id ?? `new-${i}`} className={r.active ? "cat-row" : "cat-row is-hidden"}>
                  <MediaField label="Tile photo" kind="image" value={r.image} onChange={(u) => patch(i, { image: u })} />
                  <div className="cat-fields">
                    <label>
                      Name
                      <input value={r.name} onChange={(e) => patch(i, { name: e.target.value })} placeholder="e.g. Bangles" />
                    </label>
                    <label>
                      Collection
                      <select value={r.collection} onChange={(e) => patch(i, { collection: e.target.value })}>
                        {GROUPS.map((x) => (
                          <option key={x.key} value={x.key}>
                            {x.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="check">
                      <input type="checkbox" checked={r.active} onChange={(e) => patch(i, { active: e.target.checked })} /> Show in shop
                    </label>
                    <span className="muted small">
                      {r.products} product{r.products === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="reel-actions">
                    <button type="button" onClick={() => move(i, -1)} aria-label="Move up">
                      ↑
                    </button>
                    <button type="button" onClick={() => move(i, 1)} aria-label="Move down">
                      ↓
                    </button>
                    <button
                      type="button"
                      className="danger"
                      aria-label="Delete category"
                      title={r.products ? "Move its products to another category first" : "Delete"}
                      disabled={r.products > 0}
                      onClick={() => setRows((x) => x.filter((_, j) => j !== i))}
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <div className="save-bar">
        {msg && <span className={msg.ok ? "success" : "error"}>{msg.text}</span>}
        <button type="button" className="btn btn-lg" onClick={save} disabled={busy}>
          {busy ? "Saving…" : "Save categories"}
        </button>
      </div>
    </div>
  );
}
