import Link from "next/link";
import ProductRowActions from "@/components/admin/ProductRowActions";
import { adminApi } from "@/lib/api";
import { formatINR } from "@/lib/format";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  const { products } = await adminApi<{ products: Product[] }>("/api/admin/products");

  return (
    <>
      <div className="section-head">
        <h1>Products</h1>
        <Link href="/admin/products/new" className="btn">
          + New product
        </Link>
      </div>
      {products.length ? (
        <div className="card-box">
          <table className="table">
            <thead>
              <tr>
                <th></th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.images[0] ? <img src={p.images[0]} alt="" className="thumb" /> : <div className="img-placeholder thumb">{p.name[0]}</div>}</td>
                  <td>
                    <Link href={`/admin/products/${p._id}`}>
                      <strong>{p.name}</strong>
                    </Link>
                    {p.featured && <span className="pill">Featured</span>}
                  </td>
                  <td>{p.category}</td>
                  <td>{formatINR(p.price)}</td>
                  <td className={p.stock <= 5 ? "error" : ""}>{p.stock}</td>
                  <td>{p.active ? <span className="status status-paid">live</span> : <span className="status status-cancelled">hidden</span>}</td>
                  <td>
                    <ProductRowActions id={p._id} name={p.name} active={p.active} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">
          No products yet. <Link href="/admin/products/new">Add your first product</Link>.
        </p>
      )}
    </>
  );
}
