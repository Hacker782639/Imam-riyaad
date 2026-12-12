import { markNotificationRead } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";
import { Empty, Notice, PageTitle } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/lib/format";
export const metadata = { title: "Notifications" };
export default async function Page({ searchParams }: { searchParams: Promise<{error?:string;message?:string}> }) {
 const {supabase,profile}=await requireRole("student"); const {data,error}=await supabase.from("notifications").select("*").eq("user_id",profile.id).order("created_at",{ascending:false}).limit(100); if(error) throw new Error(error.message);
 return <><PageTitle title="Notifications" subtitle="Updates about your assignments, marks and feedback."/><Notice {...await searchParams}/>{!data.length&&<Empty>No notifications yet.</Empty>}<ul className="space-y-3">{data.map(n=><li className="card" key={n.id}><div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{n.title}</h2><p className="mt-1 text-sm text-stone-600">{n.body}</p><p className="mt-2 text-xs text-stone-500">{formatDate(n.created_at)}</p></div>{!n.read_at&&<form action={markNotificationRead}><input type="hidden" name="id" value={n.id}/><SubmitButton>Mark read</SubmitButton></form>}</div></li>)}</ul></>;
}
