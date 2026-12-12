import { notFound } from "next/navigation";
import { SubmissionView } from "@/components/submission-view";
import { SubmitWork } from "@/components/submit-work";
import { PageTitle, Status } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Assignment, Submission } from "@/lib/types";

export const metadata = { title: "Assignment" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, profile } = await requireRole("student");
  const { data: assignment } = await supabase.from("assignments").select("*").eq("id", id).single<Assignment>();
  if (!assignment) notFound();
  const { data } = await supabase.from("submissions").select("*").eq("assignment_id", id).eq("student_id", profile.id).order("created_at", { ascending: false });
  const subs = (data ?? []) as Submission[];

  return (
    <>
      <PageTitle title={assignment.title}
        subtitle={`${assignment.due_at ? `Due ${formatDate(assignment.due_at)} (Nigeria time)` : "No due date"} · ${assignment.max_score} marks`} />
      {assignment.instructions && <p dir="auto" className="card mb-6 whitespace-pre-wrap wrap-anywhere">{assignment.instructions}</p>}
      {assignment.due_at && new Date(assignment.due_at).getTime() < Date.now() ? <p className="card mb-6 border-amber-300 bg-amber-50 text-sm text-amber-900">The submission deadline has passed. You can still review your previous attempts and feedback.</p> : <SubmitWork assignmentId={assignment.id} userId={profile.id} again={subs.length > 0} />}
      {subs.length > 0 && (
        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-extrabold">Your attempts</h2>
          {subs.map((sub) => (
            <article key={sub.id} className="card space-y-3">
              <Status score={sub.score} max={assignment.max_score} />
              <SubmissionView sub={sub} />
            </article>
          ))}
        </section>
      )}
    </>
  );
}
