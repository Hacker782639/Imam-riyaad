import { PageTitle } from "@/components/ui";
import { Empty } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
export const metadata = { title: "Audit log" };
export default async function Page() {
  const { supabase } = await requireRole("admin");
  const { data, error } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error(error.message);
  return <><PageTitle title="Audit log" subtitle="Recent administrative events recorded by the platform."/>{!data.length && <Empty>No audit events have been recorded yet.</Empty>}<ul className="space-y-2">{data.map((row)=><li className="card" key={row.id}><div className="flex justify-between gap-3"><strong>{row.action}</strong><time className="text-xs text-stone-500">{formatDate(row.created_at)}</time></div><p className="text-sm text-stone-600">{row.entity_type} · {row.entity_id ?? "—"}</p></li>)}</ul></>;
}
