import Link from "next/link";
import { redirect } from "next/navigation";
import NavProgress from "@/components/admin/NavProgress";
import { FRONTEND_URL, isSignedIn } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isSignedIn())) redirect("/admin/login");
  return (
    <div className="admin">
      <NavProgress />
      <aside className="admin-nav">
        <Link href="/admin" className="logo small">
          Soot <span>&amp;</span> Saaz
        </Link>
        <nav>
          <Link href="/admin">Dashboard</Link>
          <Link href="/admin/orders">Orders</Link>
          <Link href="/admin/orders?status=paid&channel=online">To pack</Link>
          <Link href="/admin/sales/new">+ Record a sale</Link>
          <span className="nav-group">Catalogue</span>
          <Link href="/admin/products">Products</Link>
          <Link href="/admin/categories">Categories</Link>
          <span className="nav-group">Website</span>
          <Link href="/admin/blog">Blog</Link>
          <span className="nav-group">People &amp; offers</span>
          <Link href="/admin/customers">Customers</Link>
          <Link href="/admin/coupons">Discount codes</Link>
          <Link href="/admin/storefront">Storefront &amp; banners</Link>
          <a href={FRONTEND_URL} target="_blank" rel="noopener noreferrer">
            View store ↗
          </a>
        </nav>
        <form action="/api/admin/logout" method="post">
          <button className="link">Log out</button>
        </form>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
