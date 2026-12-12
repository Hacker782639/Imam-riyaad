import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Empty, PageTitle } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { average } from "@/lib/format";

export const metadata = { title: "Students" };

export default async function Page() {
  const { supabase } = await requireRole("teacher");
  const [p, s] = await Promise.all([
    supabase.from("profiles").select("id, full_name").eq("role", "student").order("full_name"),
    supabase.from("submissions").select("student_id, assignment_id, score, created_at, assignment:assignments(max_score)"),
  ]);
  if (p.error || s.error) throw new Error((p.error ?? s.error)!.message);
  const subs = s.data as unknown as Parameters<typeof average>[0];

  return (
    <>
      <PageTitle title="Students" subtitle="Monitor each student's progress." />
      {!p.data.length && <Empty>No students have signed up yet.</Empty>}
      <ul className="space-y-3">
        {p.data.map((student) => {
          const mine = subs.filter((x) => x.student_id === student.id);
          const avg = average(mine);
          return (
            <li key={student.id}>
              <Link href={`/teacher/students/${student.id}`} className="card flex items-center gap-3 hover:border-brand-600">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-100 font-extrabold text-brand-900">
                  {student.full_name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold wrap-anywhere">{student.full_name}</h2>
                  <p className="text-sm text-stone-600">
                    {new Set(mine.map((x) => x.assignment_id)).size} submitted · Average {avg === null ? "-" : `${avg}%`}
                  </p>
                </div>
                <ChevronRight aria-hidden className="size-5 shrink-0 text-stone-400" />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
