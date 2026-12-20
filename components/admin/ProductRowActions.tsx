"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/** Edit / Show-Hide / Delete buttons for one row of the admin products table. */
export default function ProductRowActions({ id, name, active }: { id: string; name: string; active: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"" | "delete" | "toggle">("");

  const remove = async () => {
    if (!window.confirm(`Delete "${name}"?\n\nThis can't be undone. If you might sell it again, use "Hide" instead.`)) return;
    setBusy("delete");
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    setBusy("");
    if (res.ok) router.refresh();
    else window.alert("Couldn't delete the product. Please try again.");
  };

  const toggle = async () => {
    setBusy("toggle");
    const res = await fetch(`/api/admin/products/${id}/visibility`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    setBusy("");
    if (res.ok) router.refresh();
    else window.alert("Couldn't update the product. Please try again.");
  };

  return (
    <div className="row-actions">
      <Link href={`/admin/products/${id}`} className="act act-edit">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 20h4L19 9l-4-4L4 16v4z" />
        </svg>
        Edit
      </Link>
      <button type="button" className="act" onClick={toggle} disabled={!!busy} title={active ? "Hide from the shop" : "Show in the shop"}>
        {busy === "toggle" ? "…" : active ? "Hide" : "Show"}
      </button>
      <button type="button" className="act act-delete" onClick={remove} disabled={!!busy} aria-label={`Delete ${name}`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
        </svg>
        {busy === "delete" ? "Deleting…" : "Delete"}
      </button>
    </div>
  );
}
