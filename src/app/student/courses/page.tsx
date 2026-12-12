import { BookOpen } from "lucide-react";
import { Empty, PageTitle } from "@/components/ui";
import { requireRole } from "@/lib/auth";
export const metadata = { title: "My courses" };
export default async function Page() {
 const {supabase,profile}=await requireRole("student");
 const [{data:enrolments,error:e},{data:person,error:p}]=await Promise.all([supabase.from("enrollments").select("course:courses(id,title,description)").eq("student_id",profile.id),supabase.from("profiles").select("class_id").eq("id",profile.id).single()]);
 if(e||p) throw new Error((e??p)!.message);
 const enrolled=(enrolments??[]).flatMap((x:any)=>x.course ? [x.course] : []);
 let courseQuery=supabase.from("courses").select("id,title,description").eq("is_published",true);
 courseQuery=person?.class_id?courseQuery.or(`class_id.is.null,class_id.eq.${person.class_id}`):courseQuery.is("class_id",null);
 const {data:classCourses,error}=await courseQuery;
 if(error) throw new Error(error.message);
 const combined=[...enrolled,...(classCourses??[])];
 const items=Array.from(new Map(combined.map(c=>[c.id,c] as const)).values());
 return <><PageTitle title="My courses" subtitle="Courses assigned to your account and learning level."/>{!items.length&&<Empty>No courses have been assigned to you yet. Please contact your teacher.</Empty>}<div className="grid gap-3 sm:grid-cols-2">{items.map(c=><article className="card" key={c.id}><span className="mb-3 inline-grid size-10 place-items-center rounded-xl bg-brand-100 text-brand-800"><BookOpen/></span><h2 className="font-bold">{c.title}</h2><p className="mt-1 text-sm text-stone-600">{c.description||"Course information will be provided by your teacher."}</p></article>)}</div></>;
}
