import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, PageTitle, Status } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { average, formatDate } from "@/lib/format";
import type { Submission } from "@/lib/types";

export const metadata = { title: "Student progress" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireRole("teacher");
  const { data: student } = await supabase.from("profiles").select("full_name").eq("id", id).single();
  if (!student) notFound();
  const { data } = await supabase.from("submissions").select("*, assignment:assignments(title, max_score)")
    .eq("student_id", id).order("created_at", { ascending: false });
  const subs = (data ?? []) as (Submission & { assignment: { title: string; max_score: number } })[];
  const avg = average(subs);

  return (
    <>
      <PageTitle title={student.full_name} subtitle={avg === null ? "No marked work yet." : `Average score: ${avg}%`} />
      {!subs.length && <Empty>No submissions yet.</Empty>}
      <ul className="space-y-3">
        {subs.map((sub) => (
          <li key={sub.id}>
            <Link href={`/teacher/submissions/${sub.id}`} className="card flex flex-wrap items-center justify-between gap-2 hover:border-brand-600">
              <div>
                <h2 className="font-bold wrap-anywhere">{sub.assignment.title}</h2>
                <p className="text-sm text-stone-600">{formatDate(sub.created_at)}</p>
              </div>
              <Status score={sub.score} max={sub.assignment.max_score} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
