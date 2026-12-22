import { notFound } from "next/navigation";
import PostForm from "@/components/admin/PostForm";
import { adminApiOrNull } from "@/lib/api";
import type { Post } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  const data = await adminApiOrNull<{ post: Post }>(`/api/admin/blog/${id}`);
  if (!data) notFound();
  return (
    <>
      <h1>Edit: {data.post.title}</h1>
      <PostForm post={data.post} />
    </>
  );
}
