"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PasswordInput from "./PasswordInput";

export default function AdminResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const password = new FormData(e.currentTarget).get("password");
    const res = await fetch("/api/admin/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) }).catch(() => null);
    if (res?.ok) return router.replace("/admin/login?reset=1");
    setError((await res?.json().catch(() => null))?.error ?? "Something went wrong. Please try again.");
    setBusy(false);
  };

  return (
    <div className="login-wrap">
      <form className="form card-box login" onSubmit={onSubmit}>
        <p className="logo">
          Soot <span>&amp;</span> Saaz
        </p>
        <h1>New password</h1>
        <label>
          <span>
            Password <span className="muted small">(at least 12 characters)</span>
          </span>
          <PasswordInput autoComplete="new-password" minLength={12} />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-block" disabled={busy}>
          {busy ? "Saving…" : "Save password"}
        </button>
        <Link href="/admin/login" className="small">
          Back to login
        </Link>
      </form>
    </div>
  );
}
