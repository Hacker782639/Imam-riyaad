import { assignStudentClass, changeUserRole } from "@/app/actions";
import { Notice, PageTitle } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Students and staff" };
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const { supabase } = await requireRole("admin");
  const [people, classes] = await Promise.all([
    supabase.from("profiles").select("id, full_name, role, phone, class_id").order("full_name"),
    supabase.from("classes").select("id, name").order("name"),
  ]);
  if (people.error || classes.error) throw new Error((people.error ?? classes.error)!.message);
  return <><PageTitle title="Students & staff" subtitle="Manage registered accounts, staff access and student class placement." /><Notice {...await searchParams} />
    <ul className="space-y-3">{people.data.map((person) => <li className="card" key={person.id}>
      <div className="mb-3"><h2 className="font-bold">{person.full_name}</h2><p className="text-xs text-stone-500">{person.phone || "No phone number"} · {person.role}</p></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <form action={changeUserRole} className="flex gap-2"><input type="hidden" name="user_id" value={person.id}/><select className="input" name="role" defaultValue={person.role}><option value="student">Student</option><option value="teacher">Teacher</option><option value="admin">Administrator</option></select><SubmitButton>Save role</SubmitButton></form>
        {person.role === "student" && <form action={assignStudentClass} className="flex gap-2"><input type="hidden" name="student_id" value={person.id}/><select className="input" name="class_id" defaultValue={person.class_id ?? ""}><option value="">Unassigned</option>{classes.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><SubmitButton>Set class</SubmitButton></form>}
      </div>
    </li>)}</ul>
  </>;
}
