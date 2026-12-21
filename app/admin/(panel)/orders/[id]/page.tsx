import Link from "next/link";
import { notFound } from "next/navigation";
import OrderMessages from "@/components/admin/OrderMessages";
import OrderStatusControl from "@/components/admin/OrderStatusControl";
import StatusBadge from "@/components/admin/StatusBadge";
import { adminApiOrNull } from "@/lib/api";
import { PAID_STATUSES, type OrderStatus } from "@/lib/constants";
import { formatDate, formatINR } from "@/lib/format";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

const PAY: Record<string, string> = { razorpay: "Razorpay (online)", whatsapp: "WhatsApp booking (older order)", cash: "Cash", upi: "UPI", card: "Card", other: "Other" };

/** Ready-to-send WhatsApp text for the customer, depending on where the order is. */
function customerMessage(o: Order, url: string) {
  const first = o.customer.name.split(" ")[0];
  if (o.status === "pending")
    return `Hi ${first}! We noticed the payment for your Soot & Saaz order ${o.orderNumber} (${formatINR(o.total)}) didn't go through. Can we help?`;
  if (o.status === "paid")
    return `Hi ${first}! Thank you for your Soot & Saaz order ${o.orderNumber}. It's confirmed ✓\n\n${o.items.map((i) => `• ${i.name}${i.size ? ` (${i.size})` : ""} × ${i.qty}`).join("\n")}\nTotal paid: ${formatINR(o.total)}\n\nDelivering to: ${[o.customer.address, o.customer.city, o.customer.state, o.customer.pincode].filter(Boolean).join(", ")}\n\nIs this address right?\n\nYour order: ${url}`;
  // The link shows the product photo in the chat.
  const step = { processing: "is packed and ready for shipment 📦", shipped: "is on its way 🚚", delivered: "has been delivered. We hope you love it! 💚" }[o.status];
  if (step) return `Hi ${first}! Your Soot & Saaz order ${o.orderNumber} ${step}\n\nYour order: ${url}`;
  return `Hi ${first}! About your Soot & Saaz order ${o.orderNumber}: `;
}

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  const data = await adminApiOrNull<{ order: Order; orderUrl: string }>(`/api/admin/orders/${id}`);
  if (!data) notFound();
  const o = data.order;
  const offline = o.channel === "offline";
  const c = o.customer;
  const whatsappLink = c.phone ? `https://wa.me/91${c.phone}?text=${encodeURIComponent(customerMessage(o, data.orderUrl))}` : undefined;
  const steps = [
    { stage: "paid", label: "Order confirmed", message: o.confirmation },
    { stage: "processing", label: "Packed", message: o.updates?.processing },
    { stage: "shipped", label: "Shipped", message: o.updates?.shipped },
    { stage: "delivered", label: "Delivered", message: o.updates?.delivered },
  ].slice(0, PAID_STATUSES.indexOf(o.status as OrderStatus) + 1);

  return (
    <>
      <p className="crumbs">
        <Link href="/admin/orders">Orders</Link> / {o.orderNumber}
      </p>
      <div className="admin-head">
        <div>
          <h1>
            {o.orderNumber} <StatusBadge status={o.status} />
            {offline && <span className="pill pill-offline">In-store</span>}
          </h1>
          <p className="muted">
            Placed {formatDate(o.createdAt)}
            {o.paidAt && ` · paid ${formatDate(o.paidAt)}`} · {PAY[o.paymentMethod ?? "razorpay"] ?? o.paymentMethod}
          </p>
        </div>
      </div>

      <div className="two-col">
        <section className="card-box">
          <h2>Items</h2>
          {o.items.map((i, n) => (
            <div key={n} className="sum-row">
              <span className="row nowrap">
                {i.image ? <img src={i.image} alt="" className="thumb" /> : <span className="img-placeholder thumb">{i.name[0]}</span>}
                <span>
                  {i.product ? <Link href={`/admin/products/${i.product}`}>{i.name}</Link> : i.name}
                  {i.size ? ` (${i.size})` : ""} × {i.qty}
                </span>
              </span>
              <span>{formatINR(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="sum-row">
            <span>Subtotal</span>
            <span>{formatINR(o.subtotal)}</span>
          </div>
          {!!o.discount && (
            <div className="sum-row discount-row">
              <span>Discount{o.couponCode ? ` (${o.couponCode})` : ""}</span>
              <span>−{formatINR(o.discount)}</span>
            </div>
          )}
          <div className="sum-row">
            <span>Shipping</span>
            <span>{o.shipping ? formatINR(o.shipping) : "Free"}</span>
          </div>
          <div className="sum-row total">
            <span>Total</span>
            <span>{formatINR(o.total)}</span>
          </div>
          {o.note && <p className="muted small">Note: {o.note}</p>}
        </section>

        <aside>
          <section className="card-box">
            <h2>Customer</h2>
            <p>
              <strong>{c.name}</strong>
              {c.phone && (
                <>
                  <br />
                  <a href={`tel:${c.phone}`}>{c.phone}</a> ·{" "}
                  <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </>
              )}
              {c.email && (
                <>
                  <br />
                  <a href={`mailto:${c.email}`}>{c.email}</a>
                </>
              )}
            </p>
            {c.address && (
              <>
                <h2>Ship to</h2>
                <p className="small">
                  {c.address}
                  <br />
                  {[c.city, c.state, c.pincode].filter(Boolean).join(", ")}
                </p>
              </>
            )}
          </section>
          <section className="card-box">
            <h2>Update status</h2>
            <OrderStatusControl id={o._id} status={o.status as OrderStatus} directPayment={o.paymentMethod === "whatsapp"} offline={offline} />
            {o.status === "pending" && o.paymentMethod !== "whatsapp" && (
              <p className="muted small">
                The customer started checkout but hasn&apos;t paid. It changes to <strong>paid</strong> by itself when Razorpay confirms the payment.
              </p>
            )}
            {o.payment?.razorpayPaymentId && <p className="muted small">Razorpay payment: {o.payment.razorpayPaymentId}</p>}
          </section>
          {!offline && steps.length > 0 && <OrderMessages id={o._id} steps={steps} alert={o.alert} whatsappLink={whatsappLink} />}
        </aside>
      </div>
    </>
  );
}
