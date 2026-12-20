import CouponsManager from "@/components/admin/CouponsManager";
import { adminApi } from "@/lib/api";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

// Back to YYYY-MM-DD in India time for the date inputs.
type CouponDoc = { _id: string; code: string; type: "percent" | "flat"; value: number; minOrder: number; maxDiscount: number; usageLimit: number; used: number; startsAt?: string; expiresAt?: string; active: boolean; note: string };

const day = (d?: string) => (d ? new Date(new Date(d).getTime() + 5.5 * 3600e3).toISOString().slice(0, 10) : "");

export default async function CouponsPage() {
  const { coupons, savings } = await adminApi<{ coupons: CouponDoc[]; savings: { orders: number; amount: number } | null }>("/api/admin/coupons");

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Discount codes</h1>
          <p className="muted">
            Customers enter these at checkout. {savings ? `${savings.orders} paid orders used a code, saving customers ${formatINR(savings.amount)}.` : ""}
          </p>
        </div>
      </div>
      <CouponsManager
        initial={coupons.map((c) => ({
          id: c._id,
          code: c.code,
          type: c.type,
          value: c.value,
          minOrder: c.minOrder,
          maxDiscount: c.maxDiscount,
          usageLimit: c.usageLimit,
          used: c.used,
          startsAt: day(c.startsAt),
          expiresAt: day(c.expiresAt),
          active: c.active,
          note: c.note,
        }))}
      />
    </>
  );
}
