"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Post, PostSection } from "@/lib/types";
import ImagesField from "./ImagesField";
import MediaField from "./MediaField";

type Values = Pick<Post, "title" | "slug" | "excerpt" | "cover" | "keywords" | "published"> & { sections: (PostSection & { key: number })[] };

let nextKey = 1;
const blankSection = (): Values["sections"][number] => ({ key: nextKey++, heading: "", text: "", images: [] });

/** Writing a blog post: a title, then parts that each have their own photos (2+ become a collage) and paragraph. */
export default function PostForm({ post }: { post?: Post }) {
  const router = useRouter();
  const [v, setV] = useState<Values>(() => ({
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    cover: post?.cover ?? "",
    keywords: post?.keywords ?? [],
    published: post?.published ?? false,
    sections: post?.sections.length ? post.sections.map((s) => ({ ...s, key: nextKey++ })) : [blankSection()],
  }));
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const set = (p: Partial<Values>) => setV((x) => ({ ...x, ...p }));
  const part = (i: number, p: Partial<PostSection>) => setV((x) => ({ ...x, sections: x.sections.map((s, j) => (j === i ? { ...s, ...p } : s)) }));
  const move = (i: number, to: number) =>
    setV((x) => {
      if (to < 0 || to >= x.sections.length) return x;
      const s = [...x.sections];
      const [a] = s.splice(i, 1);
      s.splice(to, 0, a);
      return { ...x, sections: s };
    });

  const save = async (published: boolean) => {
    setBusy(published ? "publish" : "draft");
    setError("");
    const body = { ...v, published, sections: v.sections.map(({ key: _k, ...s }) => s) };
    const res = await fetch(post ? `/api/admin/blog/${post._id}` : "/api/admin/blog", { method: post ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    if (res?.ok) {
      router.push("/admin/blog");
      router.refresh();
      return;
    }
    setError((await res?.json().catch(() => null))?.error ?? "Couldn't save the post");
    setBusy("");
  };

  const remove = async () => {
    if (!post || !window.confirm(`Delete "${post.title}"? This can't be undone. (To take it off the website, save it as a draft instead.)`)) return;
    setBusy("delete");
    const res = await fetch(`/api/admin/blog/${post._id}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) {
      router.push("/admin/blog");
      router.refresh();
    } else {
      setError("Couldn't delete the post");
      setBusy("");
    }
  };

  return (
    <form className="form post-form" onSubmit={(e) => (e.preventDefault(), save(true))}>
      <section className="card-box form">
        <label>
          Title
          <input value={v.title} onChange={(e) => set({ title: e.target.value })} placeholder="How we block-print our kurtis in Jodhpur" required minLength={3} maxLength={140} />
        </label>
        <label>
          Short summary <span className="muted small">(shown on the blog page and in Google: one or two sentences)</span>
          <textarea rows={2} maxLength={300} value={v.excerpt} onChange={(e) => set({ excerpt: e.target.value })} placeholder="From carved wooden blocks to the finished kurti: a morning in our workshop." />
        </label>
        <div className="form-grid">
          <label>
            Web address <span className="muted small">(blank = from the title)</span>
            <input value={v.slug} onChange={(e) => set({ slug: e.target.value })} placeholder="block-printing-in-jodhpur" />
          </label>
          <label>
            Search words <span className="muted small">(comma separated)</span>
            <input value={v.keywords.join(", ")} onChange={(e) => set({ keywords: e.target.value.split(",").map((k) => k.trimStart()) })} placeholder="block print kurti, jodhpur, cotton kurti" />
          </label>
        </div>
        <MediaField label="Cover photo" kind="image" value={v.cover} onChange={(cover) => set({ cover })} hint="Optional. Without one, the first photo of the post is used." />
      </section>

      <h2 className="post-parts-title">The post</h2>
      <p className="muted small">Each part has its own photos and paragraph. Add two or more photos to a part and they show as a collage.</p>
      {v.sections.map((s, i) => (
        <section key={s.key} className="card-box post-part">
          <div className="post-part-head">
            <strong>Part {i + 1}</strong>
            <span className="row nowrap">
              <button type="button" className="act" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move up">
                ↑
              </button>
              <button type="button" className="act" onClick={() => move(i, i + 1)} disabled={i === v.sections.length - 1} aria-label="Move down">
                ↓
              </button>
              <button type="button" className="act act-delete" onClick={() => set({ sections: v.sections.filter((_, j) => j !== i) })} disabled={v.sections.length === 1}>
                Remove part
              </button>
            </span>
          </div>
          <ImagesField initial={s.images} onChange={(images) => part(i, { images })} />
          <label>
            Heading <span className="muted small">(optional)</span>
            <input value={s.heading} onChange={(e) => part(i, { heading: e.target.value })} maxLength={140} />
          </label>
          <label>
            Paragraph
            <textarea rows={5} value={s.text} onChange={(e) => part(i, { text: e.target.value })} maxLength={8000} placeholder="Write about these photos. Leave an empty line between paragraphs." />
          </label>
        </section>
      ))}
      <button type="button" className="btn btn-light post-add" onClick={() => set({ sections: [...v.sections, blankSection()] })}>
        + Add a part
      </button>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="row post-actions">
        <button className="btn" disabled={!!busy}>
          {busy === "publish" ? "Publishing…" : v.published ? "Save and keep live" : "Publish"}
        </button>
        <button type="button" className="btn btn-light" onClick={() => save(false)} disabled={!!busy}>
          {busy === "draft" ? "Saving…" : v.published ? "Take off website (draft)" : "Save as draft"}
        </button>
        {post && (
          <button type="button" className="link danger push-right" onClick={remove} disabled={!!busy}>
            Delete post
          </button>
        )}
      </div>
    </form>
  );
}
