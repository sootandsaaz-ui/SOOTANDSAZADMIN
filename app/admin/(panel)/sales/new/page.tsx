import OfflineSaleForm from "@/components/admin/OfflineSaleForm";
import { adminApi } from "@/lib/api";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewSalePage() {
  const products = (await adminApi<{ products: Product[] }>("/api/admin/products")).products.sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Record offline sale</h1>
          <p className="muted">For sales outside the website: shop counter, exhibitions, or WhatsApp orders paid directly. Stock is reduced automatically.</p>
        </div>
      </div>
      <OfflineSaleForm
        products={products.map((p) => ({ id: p._id, name: p.name, price: p.price, stock: p.stock, sizes: p.sizes, image: p.images[0], category: p.category }))}
      />
    </>
  );
}
