import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaffAccess } from "@/lib/staff-access";

export const metadata: Metadata = {
  title: "Administration audit",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const access = await getStaffAccess();
  if (!access) redirect("/dealer/login");
  if (access.role !== "owner") redirect("/admin");

  let records: Array<{
    id: number; product_id: string | null; action: string;
    changed_fields: string[]; created_at: string;
  }> = [];
  let failed = false;
  try {
    const result = await access.client.from("admin_audit_log")
      .select("id,product_id,action,changed_fields,created_at")
      .order("id", { ascending: false }).limit(100);
    failed = Boolean(result.error);
    records = failed ? [] : result.data ?? [];
  } catch {
    failed = true;
  }
  return (
    <section className="section narrow">
      <h1 className="page-title">Product change records</h1>
      <p>Latest 100 records. Records store field names, not old or new values. Retention is capped at 10,000 records; entries older than 90 days are pruned when products change.</p>
      {failed ? <p role="alert">Change records are unavailable. Verify the audit migration and permissions.</p>
        : records.length === 0 ? <p role="status">No change records available.</p>
          : <ol>{records.map(record => <li key={record.id}>
            <strong>{record.action}</strong> — <time dateTime={record.created_at}>{record.created_at}</time>
            <p className="muted small">Product: {record.product_id ?? "Unavailable"} / Fields: {record.changed_fields.join(", ")}</p>
          </li>)}</ol>}
      <Link className="text-link" href="/admin">Back to staff catalogue</Link>
    </section>
  );
}