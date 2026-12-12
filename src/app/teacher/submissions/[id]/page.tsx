import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmissionView } from "@/components/submission-view";
import { SubmitButton } from "@/components/submit-button";
import { Notice, PageTitle, Status } from "@/components/ui";
import { markSubmission } from "@/app/actions";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Submission } from "@/lib/types";

export const metadata = { title: "Review" };

type Row = Submission & {
  student: { full_name: string };
  marker: { full_name: string } | null;
  assignment: { title: string; instructions: string; max_score: number };
};

export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireRole("teacher");
  const { data } = await supabase.from("submissions")
    .select("*, student:profiles!submissions_student_id_fkey(full_name), marker:profiles!submissions_marked_by_fkey(full_name), assignment:assignments(title, instructions, max_score)")
    .eq("id", id).single();
  if (!data) notFound();
  const sub = data as unknown as Row;

  return (
    <>
      <PageTitle title={sub.student.full_name} subtitle={sub.assignment.title} />
      <Notice {...await searchParams} />
      {sub.assignment.instructions && (
        <details className="card mb-4">
          <summary className="cursor-pointer font-bold">Instructions</summary>
          <p dir="auto" className="mt-2 whitespace-pre-wrap">{sub.assignment.instructions}</p>
        </details>
      )}
      <section className="card mb-4 space-y-3">
        <Status score={sub.score} max={sub.assignment.max_score} />
        <SubmissionView sub={sub} />
        {sub.marker && sub.marked_at && <p className="text-xs text-stone-500">Marked by {sub.marker.full_name}, {formatDate(sub.marked_at)}</p>}
      </section>
      <form action={markSubmission} className="card space-y-4">
        <h2 className="text-lg font-extrabold text-brand-900">{sub.marked_at ? "Change mark" : "Mark this work"}</h2>
        <input type="hidden" name="id" value={sub.id} />
        <div>
          <label htmlFor="score" className="label">Score (out of {sub.assignment.max_score})</label>
          <input id="score" name="score" type="number" inputMode="decimal" min={0} max={sub.assignment.max_score} step="0.5" required
            defaultValue={sub.score ?? ""} className="input" />
        </div>
        <div>
          <label htmlFor="corrections" className="label">Corrections</label>
          <textarea id="corrections" name="corrections" dir="auto" rows={4} defaultValue={sub.corrections} className="input" />
        </div>
        <div>
          <label htmlFor="feedback" className="label">Feedback</label>
          <textarea id="feedback" name="feedback" dir="auto" rows={3} defaultValue={sub.feedback} className="input" />
        </div>
        <SubmitButton>Save mark</SubmitButton>
      </form>
      <Link href="/teacher" className="btn-ghost mt-4">Back to submissions</Link>
    </>
  );
}
