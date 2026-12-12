import Link from "next/link";
import { BookOpen, CheckCircle2, ChevronRight, TrendingUp } from "lucide-react";
import { Empty, PageTitle, Stat, Status } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { average, formatDate } from "@/lib/format";
import type { Assignment, Submission } from "@/lib/types";

export const metadata = { title: "Assignments" };

export default async function Page() {
  const { supabase, profile } = await requireRole("student");
  const { data: studentProfile } = await supabase.from("profiles").select("class_id").eq("id", profile.id).single();
  let assignmentQuery = supabase.from("assignments").select("*").eq("is_published", true).order("created_at", { ascending: false });
  assignmentQuery = studentProfile?.class_id ? assignmentQuery.or(`class_id.is.null,class_id.eq.${studentProfile.class_id}`) : assignmentQuery.is("class_id", null);
  const [a, s] = await Promise.all([
    assignmentQuery,
    supabase.from("submissions").select("*").eq("student_id", profile.id).order("created_at", { ascending: false }),
  ]);
  if (a.error || s.error) throw new Error((a.error ?? s.error)!.message);
  const assignments = a.data as Assignment[];
  const subs = s.data as Submission[];
  const latest = (id: string) => subs.find((x) => x.assignment_id === id);
  const done = assignments.filter((x) => latest(x.id)).length;
  const avg = average(subs.map((x) => ({ ...x, assignment: assignments.find((y) => y.id === x.assignment_id)! })));

  return (
    <>
      <PageTitle title={`Assalamu alaikum, ${profile.full_name.split(" ")[0]}`} subtitle="Here are your assignments." />
      <div className="mb-8 grid grid-cols-3 gap-3">
        <Stat label="To do" value={assignments.length - done} icon={BookOpen} />
        <Stat label="Submitted" value={done} icon={CheckCircle2} />
        <Stat label="Average" value={avg === null ? "-" : `${avg}%`} icon={TrendingUp} />
      </div>
      {!assignments.length && <Empty>No assignments yet. Check back soon, in sha Allah.</Empty>}
      <ul className="space-y-3">
        {assignments.map((x) => {
          const sub = latest(x.id);
          return (
            <li key={x.id}>
              <Link href={`/student/assignments/${x.id}`} className="card flex items-center gap-3 transition hover:border-brand-600">
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold wrap-anywhere">{x.title}</h2>
                  <p className="mb-2 mt-0.5 text-sm text-stone-600">{x.due_at ? `Due ${formatDate(x.due_at)}` : "No due date"}</p>
                  <Status submitted={!!sub} score={sub?.score ?? null} max={x.max_score} />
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
