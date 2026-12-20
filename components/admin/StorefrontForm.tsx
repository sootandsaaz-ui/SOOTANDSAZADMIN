"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Banner, Reel, SiteSettings } from "@/lib/types";
import MediaField from "./MediaField";

const BLANK_REEL: Reel = { title: "", caption: "", video: "", poster: "", href: "/products", cta: "Shop now" };
const BLANK_BANNER: Banner = { image: "", mobileImage: "", eyebrow: "", title: "", text: "", href: "/products", cta: "Shop now" };

export default function StorefrontForm({ initial, linkOptions }: { initial: SiteSettings; linkOptions: { href: string; label: string }[] }) {
  const router = useRouter();
  const [s, setS] = useState<SiteSettings>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const hero = (k: keyof SiteSettings["hero"], v: string) => setS((x) => ({ ...x, hero: { ...x.hero, [k]: v } }));
  const reel = (i: number, patch: Partial<Reel>) => setS((x) => ({ ...x, reels: x.reels.map((r, j) => (j === i ? { ...r, ...patch } : r)) }));
  const banner = (i: number, patch: Partial<Banner>) => setS((x) => ({ ...x, banners: x.banners.map((b, j) => (j === i ? { ...b, ...patch } : b)) }));
  const moveBanner = (i: number, to: number) =>
    setS((x) => {
      if (to < 0 || to >= x.banners.length) return x;
      const banners = [...x.banners];
      const [b] = banners.splice(i, 1);
      banners.splice(to, 0, b);
      return { ...x, banners };
    });
  const moveReel = (i: number, to: number) =>
    setS((x) => {
      if (to < 0 || to >= x.reels.length) return x;
      const reels = [...x.reels];
      const [r] = reels.splice(i, 1);
      reels.splice(to, 0, r);
      return { ...x, reels };
    });

  const save = async () => {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      setS(json.settings);
      setMsg({ ok: true, text: "Saved. The store shows your changes now." });
      router.refresh();
    } else setMsg({ ok: false, text: json.error ?? "Could not save" });
  };

  return (
    <div className="storefront">
      {/* Offer bar */}
      <section className="card-box">
        <h2>Offer bar</h2>
        <p className="muted small">The scrolling strip at the very top of every page. One message per line (up to 8).</p>
        <textarea
          className="input"
          rows={4}
          value={s.ticker.join("\n")}
          onChange={(e) => setS((x) => ({ ...x, ticker: e.target.value.split("\n") }))}
          placeholder="Free shipping on orders above ₹1,999"
        />
      </section>

      {/* Hero */}
      <section className="card-box">
        <h2>Home page hero</h2>
        <div className="form-grid form">
          <label className="wide">
            Small line above the headline
            <input value={s.hero.eyebrow} onChange={(e) => hero("eyebrow", e.target.value)} />
          </label>
          <label>
            Headline, line 1
            <input value={s.hero.line1} onChange={(e) => hero("line1", e.target.value)} />
          </label>
          <label>
            Headline, line 2 <span className="muted small">(*word* = gold italic)</span>
            <input value={s.hero.line2} onChange={(e) => hero("line2", e.target.value)} />
          </label>
          <label className="wide">
            Text under the headline
            <textarea rows={2} value={s.hero.lead} onChange={(e) => hero("lead", e.target.value)} />
          </label>
        </div>
        <div className="media-grid">
          <MediaField label="Video: computer (wide)" kind="video" value={s.hero.videoDesktop} onChange={(u) => hero("videoDesktop", u)} hint="Landscape, under 4 MB, 15–30 s loop" />
          <MediaField label="Still: computer" kind="image" value={s.hero.posterDesktop} onChange={(u) => hero("posterDesktop", u)} hint="Shown while the video loads" />
          <MediaField label="Video: phone (vertical)" kind="video" value={s.hero.videoMobile} onChange={(u) => hero("videoMobile", u)} hint="A reel works perfectly" />
          <MediaField label="Still: phone" kind="image" value={s.hero.posterMobile} onChange={(u) => hero("posterMobile", u)} />
        </div>
        <p className="muted small">Leave a slot empty to use the built-in default.</p>
      </section>

      {/* Banners */}
      <section className="card-box">
        <div className="section-head">
          <div>
            <h2>Banners</h2>
            <p className="muted small">Big promotional slides on the home page (a sale, a new collection, a festive edit). Several banners rotate automatically. Remove all to hide.</p>
          </div>
          <button type="button" className="btn btn-light" onClick={() => setS((x) => ({ ...x, banners: [...x.banners, { ...BLANK_BANNER }] }))} disabled={s.banners.length >= 8}>
            + Add banner
          </button>
        </div>
        <ol className="reel-list">
          {s.banners.map((b, i) => (
            <li key={i} className="reel-item banner-item">
              <div className="banner-media">
                <MediaField label="Photo (wide)" kind="image" value={b.image} onChange={(u) => banner(i, { image: u })} hint="Wide photos fill the banner; tall or square ones sit beside the text" />
                <MediaField label="Phone photo (optional)" kind="image" value={b.mobileImage} onChange={(u) => banner(i, { mobileImage: u })} hint="Portrait crop for phones" />
              </div>
              <div className="form reel-fields">
                <label>
                  Small line
                  <input value={b.eyebrow} onChange={(e) => banner(i, { eyebrow: e.target.value })} placeholder="Diwali sale" />
                </label>
                <label>
                  Headline
                  <input value={b.title} onChange={(e) => banner(i, { title: e.target.value })} placeholder="Flat 15% off everything" />
                </label>
                <label className="wide">
                  Text
                  <input value={b.text} onChange={(e) => banner(i, { text: e.target.value })} placeholder="Use code DIWALI15 at checkout. Ends 3 Nov." />
                </label>
                <label>
                  Button links to
                  <select value={linkOptions.some((o) => o.href === b.href) ? b.href : "__custom"} onChange={(e) => e.target.value !== "__custom" && banner(i, { href: e.target.value })}>
                    {linkOptions.map((o) => (
                      <option key={o.href} value={o.href}>
                        {o.label}
                      </option>
                    ))}
                    {!linkOptions.some((o) => o.href === b.href) && <option value="__custom">{b.href}</option>}
                  </select>
                </label>
                <label>
                  Button text
                  <input value={b.cta} onChange={(e) => banner(i, { cta: e.target.value })} />
                </label>
              </div>
              <div className="reel-actions">
                <button type="button" onClick={() => moveBanner(i, i - 1)} disabled={i === 0} aria-label="Move up">
                  ↑
                </button>
                <button type="button" onClick={() => moveBanner(i, i + 1)} disabled={i === s.banners.length - 1} aria-label="Move down">
                  ↓
                </button>
                <button type="button" className="danger" onClick={() => setS((x) => ({ ...x, banners: x.banners.filter((_, j) => j !== i) }))} aria-label="Remove banner">
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Reels */}
      <section className="card-box">
        <div className="section-head">
          <div>
            <h2>Instagram reels</h2>
            <p className="muted small">Vertical videos on the home page. Clicking one opens Instagram. Remove all of them to hide the section.</p>
          </div>
          <button type="button" className="btn btn-light" onClick={() => setS((x) => ({ ...x, reels: [...x.reels, { ...BLANK_REEL }] }))} disabled={s.reels.length >= 12}>
            + Add reel
          </button>
        </div>
        <ol className="reel-list">
          {s.reels.map((r, i) => (
            <li key={i} className="reel-item">
              <MediaField label="Video" kind="video" value={r.video} onChange={(u) => reel(i, { video: u })} />
              <div className="form reel-fields">
                <label>
                  Title
                  <input value={r.title} onChange={(e) => reel(i, { title: e.target.value })} placeholder="Rangrez Patch Top" />
                </label>
                <label>
                  Caption
                  <input value={r.caption} onChange={(e) => reel(i, { caption: e.target.value })} />
                </label>
                <label className="wide">
                  Instagram link to this reel
                  <input
                    type="url"
                    value={r.href.startsWith("/") ? "" : r.href}
                    onChange={(e) => reel(i, { href: e.target.value })}
                    placeholder="https://www.instagram.com/reel/…  (empty = opens your reels page)"
                  />
                </label>
                <MediaField label="Cover photo (optional)" kind="image" value={r.poster} onChange={(u) => reel(i, { poster: u })} />
              </div>
              <div className="reel-actions">
                <button type="button" onClick={() => moveReel(i, i - 1)} disabled={i === 0} aria-label="Move up">
                  ↑
                </button>
                <button type="button" onClick={() => moveReel(i, i + 1)} disabled={i === s.reels.length - 1} aria-label="Move down">
                  ↓
                </button>
                <button type="button" className="danger" onClick={() => setS((x) => ({ ...x, reels: x.reels.filter((_, j) => j !== i) }))} aria-label="Remove reel">
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="save-bar">
        {msg && <span className={msg.ok ? "success" : "error"}>{msg.text}</span>}
        <button type="button" className="btn btn-lg" onClick={save} disabled={busy}>
          {busy ? "Saving…" : "Save storefront"}
        </button>
      </div>
    </div>
  );
}
