"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PasswordInput from "@/components/admin/PasswordInput";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch(`/api/admin/${forgot ? "forgot" : "login"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    }).catch(() => null);
    if (res?.ok && forgot) {
      setSent(true);
      setBusy(false);
    } else if (res?.ok) {
      // Only follow same-site admin paths.
      router.replace(next?.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
      router.refresh();
    } else {
      setError(res ? ((await res.json().catch(() => ({}))).error ?? "Login failed") : "Can't reach the backend. Is it running?");
      setBusy(false);
    }
  };

  const swap = () => {
    setForgot((v) => !v);
    setSent(false);
    setError("");
  };

  return (
    <div className="login-wrap">
      <form className="form card-box login" onSubmit={onSubmit}>
        <p className="logo">
          Soot <span>&amp;</span> Saaz
        </p>
        <h1>{forgot ? "Forgot password" : "Admin login"}</h1>
        {params.get("reset") && !forgot && <p className="success small">Your new password is saved. Log in with it now.</p>}
        {forgot && !sent && <p className="muted small">Enter the admin email and we&apos;ll send you a link to choose a new password.</p>}
        {sent && <p className="success small" role="status">If that&apos;s the admin email, a link is on its way. It works for one hour. Check the spam folder too.</p>}
        <label>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        {!forgot && (
          <label>
            Password
            <PasswordInput autoComplete="current-password" />
          </label>
        )}
        {error && <p className="error">{error}</p>}
        <button className="btn btn-block" disabled={busy}>
          {busy ? "Please wait…" : forgot ? "Send me the link" : "Sign in"}
        </button>
        <button type="button" className="link small" onClick={swap}>
          {forgot ? "Back to login" : "Forgot password?"}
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
