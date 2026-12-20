import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Server-side calls from the admin panel to the backend, forwarding the admin login cookie.
 * In the browser, the admin calls its own /api/* paths, which next.config.mjs forwards to the backend.
 */
const BACKEND = (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function call(path: string) {
  const jar = await cookies();
  const c = jar.get("ss_admin");
  return fetch(`${BACKEND}${path}`, { headers: c ? { cookie: `ss_admin=${c.value}` } : {}, cache: "no-store" });
}

/** GET an admin endpoint. Sends the user to the login page if the session has expired. */
export async function adminApi<T>(path: string): Promise<T> {
  const res = await call(path);
  if (res.status === 401) redirect("/admin/login");
  if (!res.ok) throw new ApiError(res.status, `${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

/** Like adminApi(), but returns null for 404 (e.g. a deleted product). */
export async function adminApiOrNull<T>(path: string): Promise<T | null> {
  const res = await call(path);
  if (res.status === 401) redirect("/admin/login");
  if (res.status === 404) return null;
  if (!res.ok) throw new ApiError(res.status, `${path} → ${res.status}`);
  return res.json() as Promise<T>;
}

/** True when the admin cookie is valid (checked by the backend). */
export async function isSignedIn() {
  const res = await call("/api/admin/me").catch(() => null);
  return !!res?.ok;
}

/** The shop's public address, for "View store" links. */
export const FRONTEND_URL = (process.env.FRONTEND_URL ?? "http://localhost:3000").replace(/\/$/, "");
