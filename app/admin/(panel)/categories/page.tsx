import CategoriesEditor from "@/components/admin/CategoriesEditor";
import { adminApi } from "@/lib/api";

type Row = { id: string; name: string; collection: string; image: string; active: boolean; products: number };

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const { categories: initial } = await adminApi<{ categories: Row[] }>("/api/admin/categories");

  return (
    <>
      <div className="admin-head">
        <h1>Categories</h1>
        <p className="muted">Group products into Clothing, Jewellery and Accessories. The order here is the order in the menu and on the home page.</p>
      </div>
      <CategoriesEditor initial={initial} />
    </>
  );
}
