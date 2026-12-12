import Link from "next/link";
import { CheckCircle2, ChevronRight, Clock, Users } from "lucide-react";
import { Empty, PageTitle, Stat, Status } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Submissions" };

type Row = {
  id: string; created_at: string; score: number | null;
  student: { full_name: string }; assignment: { title: string; max_score: number };
};

export default async function Page({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { show = "pending" } = await searchParams;
  const { supabase } = await requireRole("teacher");
  let query = supabase.from("submissions")
    .select("id, created_at, score, student:profiles!submissions_student_id_fkey(full_name), assignment:assignments(title, max_score)")
    .order("created_at", { ascending: show === "pending" }).limit(100);
  if (show === "pending") query = query.is("score", null);
  if (show === "marked") query = query.not("score", "is", null);

  const count = { count: "exact" as const, head: true };
  const [list, pending, marked, students] = await Promise.all([
    query,
    supabase.from("submissions").select("*", count).is("score", null),
    supabase.from("submissions").select("*", count).not("score", "is", null),
    supabase.from("profiles").select("*", count).eq("role", "student"),
  ]);
  if (list.error) throw new Error(list.error.message);
  const rows = list.data as unknown as Row[];

  return (
    <>
      <PageTitle title="Submissions" subtitle="Any teacher can review any student's work." />
      <div className="mb-6 grid grid-cols-3 gap-3">
        <Stat label="To mark" value={pending.count ?? 0} icon={Clock} />
        <Stat label="Marked" value={marked.count ?? 0} icon={CheckCircle2} />
        <Stat label="Students" value={students.count ?? 0} icon={Users} />
      </div>
      <nav aria-label="Filter" className="mb-4 flex gap-2">
        {["pending", "marked", "all"].map((f) => (
          <Link key={f} href={`/teacher?show=${f}`} aria-current={show === f ? "true" : undefined}
            className={`${show === f ? "btn-primary" : "btn-ghost"} capitalize`}>{f === "pending" ? "To mark" : f}</Link>
        ))}
      </nav>
      {!rows.length && <Empty>Nothing here right now.</Empty>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id}>
            <Link href={`/teacher/submissions/${r.id}`} className="card flex items-center gap-3 hover:border-brand-600">
              <div className="min-w-0 flex-1">
                <h2 className="font-bold wrap-anywhere">{r.student.full_name}</h2>
                <p className="text-sm wrap-anywhere">{r.assignment.title}</p>
                <p className="mb-2 text-xs text-stone-500">{formatDate(r.created_at)}</p>
                <Status score={r.score} max={r.assignment.max_score} />
              </div>
              <ChevronRight aria-hidden className="size-5 shrink-0 text-stone-400" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
