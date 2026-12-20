"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ImagesField from "./ImagesField";

export interface ProductFormValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number | "";
  mrp: number | "";
  category: string;
  images: string[];
  sizes: string[];
  stock: number;
  featured: boolean;
  active: boolean;
}

const EMPTY: ProductFormValues = {
  name: "",
  slug: "",
  description: "",
  price: "",
  mrp: "",
  category: "",
  images: [],
  sizes: [],
  stock: 0,
  featured: false,
  active: true,
};

export default function ProductForm({ initial, categories = [] }: { initial?: ProductFormValues; categories?: string[] }) {
  const router = useRouter();
  const v = initial ?? EMPTY;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const body = {
      ...Object.fromEntries(fd),
      featured: fd.get("featured") === "on",
      active: fd.get("active") === "on",
    };
    const res = await fetch(v.id ? `/api/admin/products/${v.id}` : "/api/admin/products", {
      method: v.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      router.push("/admin/products");
      router.refresh();
    } else {
      setError((await res.json().catch(() => ({}))).error ?? "Could not save");
      setBusy(false);
    }
  };

  const onDelete = async () => {
    if (!v.id || !window.confirm(`Delete "${v.name}"? This can't be undone. (To just hide it, untick "Show in store".)`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/products/${v.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/admin/products");
      router.refresh();
    } else {
      setError("Could not delete");
      setBusy(false);
    }
  };

  return (
    <form className="form card-box" onSubmit={onSubmit}>
      <div className="form-grid">
        <label className="wide">
          Name
          <input name="name" defaultValue={v.name} required />
        </label>
        <label>
          URL slug <span className="muted small">(blank = from name)</span>
          <input name="slug" defaultValue={v.slug} placeholder="handloom-cotton-saree" />
        </label>
        <label>
          Category{" "}
          <a href="/admin/categories" target="_blank" className="muted small">
            (manage)
          </a>
          <select name="category" defaultValue={v.category} required>
            <option value="" disabled>
              Choose a category…
            </option>
            {[...new Set([...categories, ...(v.category ? [v.category] : [])])].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price (₹)
          <input name="price" type="number" min="1" step="1" defaultValue={v.price} required />
        </label>
        <label>
          MRP (₹) <span className="muted small">(optional, shown struck out)</span>
          <input name="mrp" type="number" min="0" step="1" defaultValue={v.mrp} />
        </label>
        <label>
          Stock
          <input name="stock" type="number" min="0" step="1" defaultValue={v.stock} required />
        </label>
        <label>
          Sizes <span className="muted small">(comma separated, blank = free size)</span>
          <input name="sizes" defaultValue={v.sizes.join(", ")} placeholder="S, M, L, XL" />
        </label>
        <label className="wide">
          Description
          <textarea name="description" rows={5} defaultValue={v.description} />
        </label>
        <div className="wide">
          <span className="field-label">Photos</span>
          <ImagesField name="images" initial={v.images} />
        </div>
        <label className="check">
          <input type="checkbox" name="active" defaultChecked={v.active} /> Show in store
        </label>
        <label className="check">
          <input type="checkbox" name="featured" defaultChecked={v.featured} /> Feature on home page
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button className="btn" disabled={busy}>
          {busy ? "Saving…" : v.id ? "Save changes" : "Create product"}
        </button>
        <button type="button" className="btn btn-light" onClick={() => router.back()} disabled={busy}>
          Cancel
        </button>
        {v.id && (
          <button type="button" className="link danger push-right" onClick={onDelete} disabled={busy}>
            Delete product
          </button>
        )}
      </div>
    </form>
  );
}
