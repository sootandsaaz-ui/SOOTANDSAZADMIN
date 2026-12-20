import StorefrontForm from "@/components/admin/StorefrontForm";
import { adminApi } from "@/lib/api";
import type { SiteSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function StorefrontPage() {
  const [{ settings }, { options: linkOptions }] = await Promise.all([
    adminApi<{ settings: SiteSettings }>("/api/admin/settings"),
    adminApi<{ options: { href: string; label: string }[] }>("/api/admin/link-options"),
  ]);

  return (
    <>
      <div className="admin-head">
        <h1>Storefront</h1>
        <p className="muted">Edit the offer bar, home page hero, banners and reels. Products and categories have their own pages.</p>
      </div>
      <StorefrontForm initial={settings} linkOptions={linkOptions} />
    </>
  );
}
