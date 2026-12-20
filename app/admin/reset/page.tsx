import AdminResetForm from "@/components/admin/AdminResetForm";

export const metadata = { title: "New password", referrer: "no-referrer" };

/** Opened from the link in the "Forgot password?" email. */
export default async function AdminResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <AdminResetForm token={String((await searchParams).token ?? "")} />;
}
