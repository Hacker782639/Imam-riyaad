import { Trash2 } from "lucide-react";
import { SubmitButton } from "@/components/submit-button";
import { TeacherAssignmentForm } from "@/components/teacher-assignment-form";
import { Empty, Notice, PageTitle } from "@/components/ui";
import { deleteAssignment } from "@/app/actions";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Assignment } from "@/lib/types";

export const metadata = { title: "Assignments" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { supabase, profile } = await requireRole("teacher");

  const [list, classes, courses, terms] = await Promise.all([
    supabase.from("assignments").select("*").order("created_at", { ascending: false }),
    supabase.from("classes").select("id,name").order("name"),
    supabase.from("courses").select("id,title").order("title"),
    supabase.from("academic_terms").select("id,name").order("starts_on", { ascending: false }),
  ]);

  if (list.error || classes.error || courses.error || terms.error) {
    throw new Error(
      (list.error ?? classes.error ?? courses.error ?? terms.error)!.message
    );
  }

  const assignments = list.data as Assignment[];

  return (
    <>
      <PageTitle title="Assignments" subtitle="Publish a task for all students." />
      <Notice {...await searchParams} />

      <TeacherAssignmentForm
        teacherId={profile.id}
        classes={classes.data ?? []}
        courses={courses.data ?? []}
        terms={terms.data ?? []}
      />

      {!assignments.length && <Empty>No assignments published yet.</Empty>}

      <ul className="space-y-3">
        {assignments.map((a) => (
          <li key={a.id} className="card">
            <h2 className="font-bold wrap-anywhere">{a.title}</h2>
            <p className="text-sm text-stone-600">
              {a.due_at ? `Due ${formatDate(a.due_at)}` : "No due date"} · {a.max_score} marks
            </p>
            <details className="mt-2">
              <summary className="cursor-pointer py-2 text-sm font-semibold text-red-700">
                Delete
              </summary>
              <form action={deleteAssignment}>
                <input type="hidden" name="id" value={a.id} />
                <SubmitButton className="btn bg-red-700 text-white">
                  <Trash2 aria-hidden className="size-4" />
                  Yes, delete it
                </SubmitButton>
              </form>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
