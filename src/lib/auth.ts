import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type Role = "student" | "teacher" | "admin";

export async function requireRole(role: Role) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("id, full_name, role").eq("id", data.user.id).single();
  if (!profile) redirect("/login?error=" + encodeURIComponent("Profile not found. Was schema.sql run?"));
  if (profile.role !== role) redirect(`/${profile.role}`);
  return { supabase, profile };
}
