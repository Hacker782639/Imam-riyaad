import Link from "next/link";
import { BookOpen, GraduationCap, Users, ClipboardList } from "lucide-react";
import { PageTitle, Stat } from "@/components/ui";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "Administration" };
export default async function Page() {
  const { supabase } = await requireRole("admin");
  const [students, teachers, classes, courses, assignments] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "teacher"),
    supabase.from("classes").select("id", { count: "exact", head: true }),
    supabase.from("courses").select("id", { count: "exact", head: true }),
    supabase.from("assignments").select("id", { count: "exact", head: true }),
  ]);
  return <>
    <PageTitle title="Administration" subtitle="Manage the academy's people, learning structure and academic records." />
    <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Students" value={students.count ?? 0} icon={Users} />
      <Stat label="Teachers" value={teachers.count ?? 0} icon={GraduationCap} />
      <Stat label="Classes" value={classes.count ?? 0} icon={BookOpen} />
      <Stat label="Assignments" value={assignments.count ?? 0} icon={ClipboardList} />
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <Link className="card hover:border-brand-600" href="/admin/students"><h2 className="font-bold">Students & staff</h2><p className="text-sm text-stone-600">Review accounts, assign classes and manage roles.</p></Link>
      <Link className="card hover:border-brand-600" href="/admin/academics"><h2 className="font-bold">Classes & courses</h2><p className="text-sm text-stone-600">Create and organise the academy curriculum.</p></Link>
      <Link className="card hover:border-brand-600" href="/admin/terms"><h2 className="font-bold">Academic terms</h2><p className="text-sm text-stone-600">Manage sessions and term dates.</p></Link>
      <Link className="card hover:border-brand-600" href="/admin/audit"><h2 className="font-bold">Audit log</h2><p className="text-sm text-stone-600">Review recorded administrative activity.</p></Link>
    </div>
  </>;
}
