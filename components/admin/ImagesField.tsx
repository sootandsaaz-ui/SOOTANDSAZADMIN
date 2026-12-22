"use client";

import { useEffect, useRef, useState } from "react";
import { uploadMedia } from "@/lib/upload-client";

/**
 * Product photo manager: drag & drop or pick from the phone, reorder, remove.
 * The first photo is the main one (shown on cards). Value is kept in a hidden
 * input named `name`, one URL per line, so it posts with the rest of the form.
 */
export default function ImagesField({ name, initial, onChange }: { name?: string; initial: string[]; onChange?: (urls: string[]) => void }) {
  const [images, setImages] = useState<string[]>(initial);
  // Lets a parent (the blog editor) keep its own copy of the list.
  const report = useRef(onChange);
  report.current = onChange;
  useEffect(() => report.current?.(images), [images]);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [link, setLink] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setError("");
    setUploading((n) => n + list.length);
    // Upload in parallel but keep the order the files were chosen in.
    const results = await Promise.allSettled(list.map((f) => uploadMedia(f)));
    const urls: string[] = [];
    const errors: string[] = [];
    results.forEach((r) => (r.status === "fulfilled" ? urls.push(r.value) : errors.push((r.reason as Error).message)));
    setImages((cur) => [...cur, ...urls]);
    setUploading((n) => n - list.length);
    if (errors.length) setError(errors.join(" "));
  };

  const move = (i: number, to: number) =>
    setImages((cur) => {
      if (to < 0 || to >= cur.length) return cur;
      const next = [...cur];
      const [x] = next.splice(i, 1);
      next.splice(to, 0, x);
      return next;
    });

  const addLink = () => {
    const u = link.trim();
    if (/^https?:\/\/\S+$/i.test(u) || u.startsWith("/")) {
      setImages((cur) => [...cur, u]);
      setLink("");
    } else setError("Paste a full image link (https://…) or a site path (/images/…)");
  };

  return (
    <div className="images-field">
      {name && <input type="hidden" name={name} value={images.join("\n")} />}

      <div
        className={drag ? "dropzone is-drag" : "dropzone"}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="9" cy="10" r="2" />
          <path d="M21 16l-5-5-8 8" />
        </svg>
        <strong>{uploading ? `Uploading ${uploading} photo${uploading > 1 ? "s" : ""}…` : "Add photos"}</strong>
        <span>Drag photos here or tap to choose. Big phone photos are resized automatically.</span>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => e.target.files && addFiles(e.target.files)} />
      </div>

      {images.length > 0 && (
        <ul className="thumbs-grid">
          {images.map((src, i) => (
            <li key={src + i} className={i === 0 ? "is-main" : ""}>
              <img src={src} alt="" />
              {i === 0 ? <span className="main-tag">Main photo</span> : (
                <button type="button" className="make-main" onClick={() => move(i, 0)}>
                  Make main
                </button>
              )}
              <div className="thumb-actions">
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move left">
                  ←
                </button>
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} aria-label="Move right">
                  →
                </button>
                <button type="button" className="danger" onClick={() => setImages((cur) => cur.filter((_, j) => j !== i))} aria-label="Remove photo">
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <details className="link-add">
        <summary>Or add a photo by link</summary>
        <div className="row">
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault(); // don't submit the product form
                addLink();
              }
            }}
            placeholder="https://… or /images/products/…"
            className="grow"
          />
          <button type="button" className="btn btn-light" onClick={addLink}>
            Add
          </button>
        </div>
      </details>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
