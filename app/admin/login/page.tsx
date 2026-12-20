"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    }).catch(() => null);
    if (res?.ok) {
      // Only follow same-site admin paths.
      router.replace(next?.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
      router.refresh();
    } else {
      setError(res ? ((await res.json().catch(() => ({}))).error ?? "Login failed") : "Can't reach the backend. Is it running?");
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <form className="form card-box login" onSubmit={onSubmit}>
        <p className="logo">
          Soot <span>&amp;</span> Saaz
        </p>
        <h1>Admin login</h1>
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-block" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
