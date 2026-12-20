"use client";

const MAX_SIDE = 1600;
const MAX_BYTES = 4 * 1024 * 1024;

/** Resize a photo so its longest side is ≤ 1600 px and re-encode as JPEG (phone photos: ~5 MB → ~300 KB). */
async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}

/** Upload a photo or video to the media store (via the backend). Resolves to its URL, or throws a readable message. */
export async function uploadMedia(file: File): Promise<string> {
  const ready = file.type.startsWith("image/") ? await compressImage(file) : file;
  if (ready.size > MAX_BYTES) {
    throw new Error(`${file.name} is ${(ready.size / 1048576).toFixed(1)} MB. The limit is 4 MB, so trim or compress the video first.`);
  }
  const body = new FormData();
  body.append("file", ready);
  const res = await fetch("/api/admin/media", { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? `Upload failed (${res.status})`);
  return json.url as string;
}
