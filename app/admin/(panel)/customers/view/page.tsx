import Link from "next/link";
import { notFound } from "next/navigation";
import StatusBadge from "@/components/admin/StatusBadge";
import { PAID_STATUSES } from "@/lib/constants";
import { adminApiOrNull } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import type { CustomerSummary, Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CustomerView({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  if (!key) notFound();
  const data = await adminApiOrNull<{ summary: CustomerSummary; orders: Order[] }>(`/api/admin/customers/view?key=${encodeURIComponent(key)}`);
  if (!data) notFound();
  const { summary, orders } = data;
  const paid = orders.filter((o) => (PAID_STATUSES as string[]).includes(o.status));
  const units = new Map<string, number>();
  for (const o of paid) for (const i of o.items) units.set(i.name, (units.get(i.name) ?? 0) + i.qty);
  const favourites = [...units.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const last = orders[0];

  return (
    <>
      <p className="crumbs">
        <Link href="/admin/customers">Customers</Link> / {summary.name}
      </p>
      <div className="admin-head">
        <div>
          <h1>
            {summary.name} {summary.registered && <span className="pill">Account</span>}
          </h1>
          <p className="muted">
            {[summary.phone, summary.email, summary.city].filter(Boolean).join(" · ")}
            {summary.joined && ` · joined ${formatDate(summary.joined)}`}
          </p>
        </div>
        {summary.phone && (
          <a className="btn btn-light" href={`https://wa.me/91${summary.phone}`} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        )}
      </div>

      <div className="stats">
        <div className="stat">
          <span>Total spent</span>
          <strong>{formatINR(summary.spent)}</strong>
        </div>
        <div className="stat">
          <span>Paid orders</span>
          <strong>{summary.orders}</strong>
          <em>
            {summary.online} online · {summary.offline} in-store
          </em>
        </div>
        <div className="stat">
          <span>Average order</span>
          <strong>{formatINR(summary.orders ? Math.round(summary.spent / summary.orders) : 0)}</strong>
        </div>
      </div>

      <div className="two-col">
        <section className="card-box">
          <h2>Orders</h2>
          {orders.length ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <Link href={`/admin/orders/${o._id}`}>
                        <strong>{o.orderNumber}</strong>
                      </Link>
                      {o.channel === "offline" && <span className="pill pill-offline">In-store</span>}
                    </td>
                    <td className="small">{o.items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ""} × ${i.qty}`).join(", ")}</td>
                    <td>{formatINR(o.total)}</td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="muted small">{formatDate(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="muted">No orders yet.</p>
          )}
        </section>
        <aside className="card-box">
          <h2>Favourite pieces</h2>
          {favourites.length ? (
            <ul className="plain low-list">
              {favourites.map(([name, n]) => (
                <li key={name}>
                  <span>{name}</span>
                  <strong>× {n}</strong>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Nothing bought yet.</p>
          )}
          {last?.customer.address && (
            <>
              <h2 style={{ marginTop: 20 }}>Last shipping address</h2>
              <p className="small">
                {last.customer.address}
                <br />
                {[last.customer.city, last.customer.state, last.customer.pincode].filter(Boolean).join(", ")}
              </p>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
