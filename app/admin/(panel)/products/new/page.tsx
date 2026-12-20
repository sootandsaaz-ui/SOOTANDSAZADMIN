import ProductForm from "@/components/admin/ProductForm";
import { adminApi } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function NewProduct() {
  const { categories } = await adminApi<{ categories: string[] }>("/api/admin/category-names");
  return (
    <>
      <h1>New product</h1>
      <ProductForm categories={categories} />
    </>
  );
}
