import { Trash2 } from "lucide-react";
import { SubmitButton } from "@/components/submit-button";
import { Empty, Notice, PageTitle } from "@/components/ui";
import { createAssignment, deleteAssignment } from "@/app/actions";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Assignment } from "@/lib/types";

export const metadata = { title: "Assignments" };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const { supabase } = await requireRole("teacher");
  const [list, classes, courses, terms] = await Promise.all([
    supabase.from("assignments").select("*").order("created_at", { ascending: false }),
    supabase.from("classes").select("id,name").order("name"),
    supabase.from("courses").select("id,title").order("title"),
    supabase.from("academic_terms").select("id,name").order("starts_on", { ascending: false }),
  ]);
  if (list.error || classes.error || courses.error || terms.error) throw new Error((list.error ?? classes.error ?? courses.error ?? terms.error)!.message);
  const assignments = list.data as Assignment[];

  return (
    <>
      <PageTitle title="Assignments" subtitle="Publish a task for all students." />
      <Notice {...await searchParams} />
      <form action={createAssignment} className="card mb-8 space-y-4">
        <h2 className="text-lg font-extrabold text-brand-900">New assignment</h2>
        <div>
          <label htmlFor="title" className="label">Title</label>
          <input id="title" name="title" required maxLength={200} className="input" placeholder="e.g. Memorise Surah Al-Mulk, verses 1-10" />
        </div>
        <div>
          <label htmlFor="instructions" className="label">Instructions</label>
          <textarea id="instructions" name="instructions" dir="auto" rows={4} className="input" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="due_at" className="label">Due date (Nigeria time, optional)</label>
            <input id="due_at" name="due_at" type="datetime-local" className="input" />
          </div>
          <div>
            <label htmlFor="max_score" className="label">Total marks</label>
            <input id="max_score" name="max_score" type="number" min={1} max={1000} defaultValue={100} required className="input" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label htmlFor="class_id" className="label">Target class</label><select id="class_id" name="class_id" className="input"><option value="">All students</option>{classes.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label htmlFor="course_id" className="label">Course</label><select id="course_id" name="course_id" className="input"><option value="">General assignment</option>{courses.data.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
          <div><label htmlFor="term_id" className="label">Academic term</label><select id="term_id" name="term_id" className="input"><option value="">No term</option>{terms.data.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
        </div>
        <SubmitButton>Publish assignment</SubmitButton>
      </form>
      {!assignments.length && <Empty>No assignments published yet.</Empty>}
      <ul className="space-y-3">
        {assignments.map((a) => (
          <li key={a.id} className="card">
            <h2 className="font-bold wrap-anywhere">{a.title}</h2>
            <p className="text-sm text-stone-600">{a.due_at ? `Due ${formatDate(a.due_at)}` : "No due date"} · {a.max_score} marks</p>
            <details className="mt-2">
              <summary className="cursor-pointer py-2 text-sm font-semibold text-red-700">Delete</summary>
              <form action={deleteAssignment}>
                <input type="hidden" name="id" value={a.id} />
                <SubmitButton className="btn bg-red-700 text-white"><Trash2 aria-hidden className="size-4" />Yes, delete it</SubmitButton>
              </form>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
