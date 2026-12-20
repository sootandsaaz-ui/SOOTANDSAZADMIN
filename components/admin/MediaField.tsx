"use client";

import { useRef, useState } from "react";
import { uploadMedia } from "@/lib/upload-client";

/** One photo or video slot: preview + upload/replace + optional link. Controlled. */
export default function MediaField({
  label,
  kind,
  value,
  onChange,
  hint,
}: {
  label: string;
  kind: "image" | "video";
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await uploadMedia(file));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="media-field">
      <span className="media-label">{label}</span>
      <div className={`media-preview ${kind}`}>
        {value ? (
          kind === "video" ? (
            <video src={value} muted loop playsInline autoPlay />
          ) : (
            <img src={value} alt="" />
          )
        ) : (
          <span className="muted small">No {kind}</span>
        )}
      </div>
      <div className="row">
        <button type="button" className="btn btn-light btn-sm" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? "Uploading…" : value ? `Replace ${kind}` : `Upload ${kind}`}
        </button>
        {value && (
          <button type="button" className="link small" onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </div>
      {hint && <span className="muted small">{hint}</span>}
      {error && <span className="error small">{error}</span>}
      <input
        ref={input}
        type="file"
        hidden
        accept={kind === "video" ? "video/mp4,video/webm" : "image/jpeg,image/png,image/webp"}
        onChange={(e) => pick(e.target.files?.[0])}
      />
    </div>
  );
}
