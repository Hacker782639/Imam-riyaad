import Link from "next/link";
import { Empty, PageTitle, Status } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import type { Submission } from "@/lib/types";

export const metadata = { title: "My results" };

export default async function Page() {
  const { supabase, profile } = await requireRole("student");
  const { data, error } = await supabase.from("submissions").select("*, assignment:assignments(title, max_score)")
    .eq("student_id", profile.id).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const subs = data as (Submission & { assignment: { title: string; max_score: number } })[];

  return (
    <>
      <PageTitle title="My results" subtitle="Your submission history, marks and feedback." />
      {!subs.length && <Empty>You have not submitted anything yet.</Empty>}
      <ul className="space-y-3">
        {subs.map((sub) => (
          <li key={sub.id}>
            <Link href={`/student/assignments/${sub.assignment_id}`} className="card block hover:border-brand-600">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold wrap-anywhere">{sub.assignment.title}</h2>
                <Status score={sub.score} max={sub.assignment.max_score} />
              </div>
              <p className="mt-1 text-sm text-stone-600">Submitted {formatDate(sub.created_at)}</p>
              {sub.feedback && <p className="mt-2 line-clamp-2 text-sm">{sub.feedback}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
