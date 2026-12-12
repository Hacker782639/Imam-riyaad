import { createAcademicTerm, updateAcademicTerm, deleteAcademicTerm } from "@/app/actions";
import { Notice, PageTitle } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
export const metadata = { title: "Academic terms" };
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const { supabase } = await requireRole("admin");
  const { data, error } = await supabase.from("academic_terms").select("*").order("starts_on", { ascending: false });
  if (error) throw new Error(error.message);
  return <><PageTitle title="Academic terms" subtitle="Set the academy's sessions and term calendar."/><Notice {...await searchParams}/>
    <form action={createAcademicTerm} className="card mb-6 space-y-3"><label className="label">Term name<input name="name" className="input" required placeholder="2026/2027 — First Term"/></label><div className="grid gap-3 sm:grid-cols-2"><label className="label">Starts<input name="starts_on" type="date" className="input" required/></label><label className="label">Ends<input name="ends_on" type="date" className="input" required/></label></div><label className="flex items-center gap-2 text-sm"><input name="is_current" type="checkbox"/> Set as current term</label><SubmitButton>Create term</SubmitButton></form>
    <ul className="space-y-3">{data.map(t=><li className="card" key={t.id}><form action={updateAcademicTerm} className="space-y-3"><input type="hidden" name="id" value={t.id}/><input name="name" required defaultValue={t.name} className="input"/><div className="grid gap-3 sm:grid-cols-2"><input name="starts_on" type="date" required defaultValue={t.starts_on} className="input"/><input name="ends_on" type="date" required defaultValue={t.ends_on} className="input"/></div><label className="flex items-center gap-2 text-sm"><input name="is_current" type="checkbox" defaultChecked={t.is_current}/> Current term</label><SubmitButton>Save term</SubmitButton></form><form action={deleteAcademicTerm} className="mt-2"><input type="hidden" name="id" value={t.id}/><SubmitButton className="btn-ghost text-red-700">Delete term</SubmitButton></form></li>)}</ul>
  </>;
}
