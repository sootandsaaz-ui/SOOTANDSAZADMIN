import Link from "next/link";
import { adminApi } from "@/lib/api";
import type { CustomerSummary } from "@/lib/types";
import { formatDate, formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

/** Last activity as a timestamp (dates arrive from the API as ISO strings). */
const when = (c: { lastOrder?: string; joined?: string }) => Date.parse(c.lastOrder ?? c.joined ?? "") || 0;

const SORTS = {
  spent: { label: "Top spenders", fn: (a: { spent: number }, b: { spent: number }) => b.spent - a.spent },
  recent: { label: "Most recent", fn: (a: { lastOrder?: string; joined?: string }, b: { lastOrder?: string; joined?: string }) => when(b) - when(a) },
  orders: { label: "Most orders", fn: (a: { orders: number }, b: { orders: number }) => b.orders - a.orders },
} as const;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; sort?: string; type?: string }> }) {
  const { q, sort = "recent", type } = await searchParams;
  let list = (await adminApi<{ customers: CustomerSummary[] }>("/api/admin/customers")).customers;
  const total = list.length;
  const registered = list.filter((c) => c.registered).length;
  const repeat = list.filter((c) => c.orders > 1).length;

  if (type === "registered") list = list.filter((c) => c.registered);
  if (type === "guests") list = list.filter((c) => !c.registered);
  const term = q?.trim().toLowerCase();
  if (term) list = list.filter((c) => `${c.name} ${c.email} ${c.phone} ${c.city}`.toLowerCase().includes(term));
  list.sort((SORTS[sort as keyof typeof SORTS] ?? SORTS.recent).fn);

  const link = (p: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: term, sort, type, ...p })) if (v) sp.set(k, v);
    return `/admin/customers?${sp}`;
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Customers</h1>
          <p className="muted">
            {total} customers · {registered} with an account · {repeat} bought more than once
          </p>
        </div>
        <form action="/admin/customers" className="toolbar">
          {type && <input type="hidden" name="type" value={type} />}
          <input type="hidden" name="sort" value={sort} />
          <input name="q" defaultValue={q} placeholder="Name, email, phone or city" className="admin-search" aria-label="Search customers" />
        </form>
      </div>

      <div className="collection-tabs">
        <Link href={link({ type: undefined })} className={!type ? "is-active" : ""}>
          Everyone
        </Link>
        <Link href={link({ type: "registered" })} className={type === "registered" ? "is-active" : ""}>
          With account
        </Link>
        <Link href={link({ type: "guests" })} className={type === "guests" ? "is-active" : ""}>
          Guests
        </Link>
      </div>
      <div className="chips">
        {Object.entries(SORTS).map(([k, s]) => (
          <Link key={k} href={link({ sort: k })} className={k === sort ? "chip is-active" : "chip"}>
            {s.label}
          </Link>
        ))}
      </div>

      {list.length ? (
        <div className="card-box">
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact</th>
                <th>City</th>
                <th>Orders</th>
                <th>Spent</th>
                <th>Last order</th>
              </tr>
            </thead>
            <tbody>
              {list.slice(0, 500).map((c) => (
                <tr key={c.key}>
                  <td>
                    <Link href={`/admin/customers/view?key=${encodeURIComponent(c.key)}`}>
                      <strong>{c.name}</strong>
                    </Link>
                    {c.registered && <span className="pill">Account</span>}
                  </td>
                  <td className="small">
                    {c.phone && <div>{c.phone}</div>}
                    {c.email && <div className="muted">{c.email}</div>}
                  </td>
                  <td>{c.city || <span className="muted">—</span>}</td>
                  <td>
                    {c.orders}
                    {c.offline > 0 && <div className="muted small">{c.offline} in-store</div>}
                  </td>
                  <td>{formatINR(c.spent)}</td>
                  <td className="muted small">{c.lastOrder ? formatDate(c.lastOrder) : c.joined ? `Joined ${formatDate(c.joined)}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">No customers match. Customers appear here once they create an account or pay for an order.</p>
      )}
    </>
  );
}
