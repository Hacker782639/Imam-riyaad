export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(iso));

export const percent = (score: number, max: number) => Math.round((score / max) * 100);

/** Average percentage over marked submissions, using the latest attempt per student and assignment. */
export function average(subs: { student_id: string; assignment_id: string; score: number | null; created_at: string; assignment: { max_score: number } }[]) {
  const latest = new Map<string, (typeof subs)[number]>();
  for (const s of [...subs].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (s.score !== null) latest.set(s.student_id + s.assignment_id, s);
  }
  if (!latest.size) return null;
  const total = [...latest.values()].reduce((sum, s) => sum + percent(s.score!, s.assignment.max_score), 0);
  return Math.round(total / latest.size);
}
