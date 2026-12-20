import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { adminApi, adminApiOrNull } from "@/lib/api";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  const [data, { categories }] = await Promise.all([
    adminApiOrNull<{ product: Product }>(`/api/admin/products/${id}`),
    adminApi<{ categories: string[] }>("/api/admin/category-names"),
  ]);
  if (!data) notFound();
  const p = data.product;

  return (
    <>
      <h1>Edit: {p.name}</h1>
      <ProductForm
        categories={categories}
        initial={{
          id: p._id,
          name: p.name,
          slug: p.slug,
          description: p.description,
          price: p.price,
          mrp: p.mrp ?? "",
          category: p.category,
          images: p.images,
          sizes: p.sizes,
          stock: p.stock,
          featured: p.featured,
          active: p.active,
        }}
      />
    </>
  );
}
