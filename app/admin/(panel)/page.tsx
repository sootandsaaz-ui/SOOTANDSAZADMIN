import Link from "next/link";
import StatusBadge from "@/components/admin/StatusBadge";
import StockTable from "@/components/admin/StockTable";
import { adminApi } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import type { Stats } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const s = await adminApi<Stats>("/api/admin/stats");
  const peak = Math.max(1, ...s.days.map((d) => d.online + d.offline));

  return (
    <>
      <div className="admin-head">
        <h1>Dashboard</h1>
        <div className="row">
          <Link href="/admin/sales/new" className="btn">
            + Record a sale
          </Link>
          <Link href="/admin/products/new" className="btn btn-light">
            + Add product
          </Link>
        </div>
      </div>

      {/* Sales */}
      <div className="stats">
        <div className="stat">
          <span>Today</span>
          <strong>{formatINR(s.rev.today.total)}</strong>
          <em>
            {s.rev.today.orders} sale{s.rev.today.orders === 1 ? "" : "s"} · online {formatINR(s.rev.today.online)} · in-store {formatINR(s.rev.today.offline)}
          </em>
        </div>
        <div className="stat">
          <span>Last 30 days</span>
          <strong>{formatINR(s.rev.d30.total)}</strong>
          <em>
            online {formatINR(s.rev.d30.online)} · in-store {formatINR(s.rev.d30.offline)}
          </em>
        </div>
        <div className="stat">
          <span>All time</span>
          <strong>{formatINR(s.rev.all.total)}</strong>
          <em>{s.rev.all.orders} paid sales</em>
        </div>
        <Link href="/admin/orders?status=pending" className="stat">
          <span>Unpaid checkouts</span>
          <strong>{s.unpaid}</strong>
          <em>{s.unpaid ? "Started but not paid →" : "None"}</em>
        </Link>
        <Link href="/admin/orders?status=paid&channel=online" className={s.toShip ? "stat stat-alert" : "stat"}>
          <span>To pack &amp; ship</span>
          <strong>{s.toShip}</strong>
          <em>{s.toShip ? "Online orders waiting →" : "All caught up"}</em>
        </Link>
      </div>

      <div className="two-col">
        <section className="card-box">
          <div className="section-head">
            <h2>Sales, last 14 days</h2>
            <span className="legend">
              <i className="sw sw-online" /> Online <i className="sw sw-offline" /> In-store
            </span>
          </div>
          <div className="bars" role="img" aria-label="Daily sales for the last 14 days">
            {s.days.map((d) => (
              <div key={d.key} className="bar-col" title={`${d.label}: online ${formatINR(d.online)}, in-store ${formatINR(d.offline)}`}>
                <div className="bar-stack">
                  <span className="bar-offline" style={{ height: `${(d.offline / peak) * 100}%` }} />
                  <span className="bar-online" style={{ height: `${(d.online / peak) * 100}%` }} />
                </div>
                <span className="bar-label">{d.label.split(" ")[0]}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card-box">
          <div className="section-head">
            <h2>Customers</h2>
            <Link href="/admin/customers" className="small">
              View all →
            </Link>
          </div>
          <ul className="plain low-list">
            <li>
              <span>People who bought</span>
              <strong>{s.customers.buyers}</strong>
            </li>
            <li>
              <span>Accounts on the website</span>
              <strong>{s.customers.accounts}</strong>
            </li>
            <li>
              <span>New accounts, last 30 days</span>
              <strong>{s.customers.new30}</strong>
            </li>
          </ul>
        </section>
      </div>

      <div className="two-col">
        <section className="card-box">
          <div className="section-head">
            <h2>Recent sales</h2>
            <Link href="/admin/orders" className="small">
              All orders →
            </Link>
          </div>
          {s.recent.length ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {s.recent.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`}>
                        <strong>{o.orderNumber}</strong>
                      </Link>
                      {o.channel === "offline" && <span className="pill pill-offline">In-store</span>}
                    </td>
                    <td>{o.customer}</td>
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
            <p className="muted">No sales yet.</p>
          )}
        </section>
        <section className="card-box">
          <h2>Best sellers, 30 days</h2>
          {s.top.length ? (
            <ul className="plain low-list">
              {s.top.map((t) => (
                <li key={t.id}>
                  <Link href={`/admin/products/${t.id}`}>{t.name}</Link>
                  <span className="small">
                    <strong>{t.units}</strong> sold · {formatINR(t.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Nothing sold in the last 30 days yet.</p>
          )}
        </section>
      </div>

      {/* Stock */}
      <section className="card-box">
        <div className="section-head">
          <div>
            <h2>Stock</h2>
            <p className="muted small">
              {s.stockUnits} pieces in stock, worth {formatINR(s.stockValue)} at selling price · {s.outOfStock} sold out · {s.lowStock} running low
            </p>
          </div>
        </div>
        <StockTable rows={s.inventory} />
      </section>
    </>
  );
}
