const LABEL: Record<string, string> = { pending: "unpaid", paid: "paid", processing: "packed" };

export default function StatusBadge({ status }: { status: string }) {
  return <span className={`status status-${status}`}>{LABEL[status] ?? status}</span>;
}
