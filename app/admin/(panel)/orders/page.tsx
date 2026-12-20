import Link from "next/link";
import StatusBadge from "@/components/admin/StatusBadge";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import { adminApi } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; channel?: string; q?: string }> }) {
  const { status, channel: rawChannel, q } = await searchParams;
  const channel = rawChannel === "online" || rawChannel === "offline" ? rawChannel : undefined;
  const valid = status && ORDER_STATUSES.includes(status as OrderStatus) ? status : undefined;
  const term = q?.trim();
  const link = (p: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({ status: valid, channel, q: term, ...p })) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };
  const qs = new URLSearchParams();
  if (valid) qs.set("status", valid);
  if (channel) qs.set("channel", channel);
  if (term) qs.set("q", term);
  const { orders } = await adminApi<{ orders: Order[] }>(`/api/admin/orders?${qs}`);

  return (
    <>
      <div className="admin-head">
        <h1>Orders</h1>
        <div className="row">
          <form action="/admin/orders" className="toolbar">
            {valid && <input type="hidden" name="status" value={valid} />}
            {channel && <input type="hidden" name="channel" value={channel} />}
            <input name="q" defaultValue={term} placeholder="Order no., name or phone" aria-label="Search orders" className="admin-search" />
          </form>
          <Link href="/admin/sales/new" className="btn">
            + Record offline sale
          </Link>
        </div>
      </div>
      <div className="collection-tabs">
        <Link href={link({ channel: undefined })} className={!channel ? "is-active" : ""}>
          All sales
        </Link>
        <Link href={link({ channel: "online" })} className={channel === "online" ? "is-active" : ""}>
          Website orders
        </Link>
        <Link href={link({ channel: "offline" })} className={channel === "offline" ? "is-active" : ""}>
          In-store / offline
        </Link>
      </div>
      <div className="chips">
        <Link href={link({ status: undefined })} className={!valid ? "chip is-active" : "chip"}>
          All
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={link({ status: s })} className={s === valid ? "chip is-active" : "chip"}>
            {s}
          </Link>
        ))}
      </div>
      {orders.length ? (
        <div className="card-box">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Placed</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>
                    <Link href={`/admin/orders/${o._id}`}>
                      <strong>{o.orderNumber}</strong>
                    </Link>
                    {o.channel === "offline" && <span className="pill pill-offline">In-store · {o.paymentMethod}</span>}
                  </td>
                  <td>
                    {o.customer.name}
                    <br />
                    <span className="muted small">{o.customer.city}</span>
                  </td>
                  <td>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                  <td>{formatINR(o.total)}</td>
                  <td>
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="muted">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">No orders match these filters.</p>
      )}
    </>
  );
}
