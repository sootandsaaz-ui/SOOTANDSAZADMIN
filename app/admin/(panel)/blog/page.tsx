import Link from "next/link";
import { adminApi, FRONTEND_URL } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Post } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminBlog() {
  const { posts } = await adminApi<{ posts: Post[] }>("/api/admin/blog");
  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Blog</h1>
          <p className="muted">Stories with photos for the Journal on your website. Good posts also help people find you on Google.</p>
        </div>
        <Link href="/admin/blog/new" className="btn">
          + New post
        </Link>
      </div>
      {posts.length ? (
        <div className="card-box">
          <table className="table">
            <thead>
              <tr>
                <th></th>
                <th>Title</th>
                <th>Photos</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p._id}>
                  <td>{p.cover ? <img src={p.cover} alt="" className="thumb" /> : <div className="img-placeholder thumb">{p.title[0]}</div>}</td>
                  <td>
                    <Link href={`/admin/blog/${p._id}`}>
                      <strong>{p.title}</strong>
                    </Link>
                  </td>
                  <td>{p.photos ?? 0}</td>
                  <td>
                    <span className={p.published ? "status status-paid" : "status status-cancelled"}>{p.published ? "Live" : "Draft"}</span>
                  </td>
                  <td className="muted">{formatDate(p.publishedAt ?? p.createdAt)}</td>
                  <td className="row nowrap">
                    <Link href={`/admin/blog/${p._id}`} className="act act-edit">
                      Edit
                    </Link>
                    {p.published && (
                      <a href={`${FRONTEND_URL}/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="act">
                        View ↗
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card-box">
          <p>No posts yet. Write about a new collection, how a piece is made, or how to style it. Each part of a post can have its own photos and paragraph.</p>
          <Link href="/admin/blog/new" className="btn">
            Write the first post
          </Link>
        </div>
      )}
    </>
  );
}
