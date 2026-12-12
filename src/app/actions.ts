"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { configured } from "@/lib/supabase/env";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const back = (path: string, key: "error" | "message", value: string): never =>
  redirect(`${path}?${key}=${encodeURIComponent(value)}`);

async function origin() {
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

export async function login(form: FormData) {
  if (!configured) back("/login", "error", "Supabase is not set up yet. See the README.");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: text(form, "email"), password: String(form.get("password")) });
  if (error) back("/login", "error", error.message);
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user!.id).single();
  redirect(profile?.role === "admin" ? "/admin" : profile?.role === "teacher" ? "/teacher" : "/student");
}

export async function signup(form: FormData) {
  if (!configured) back("/signup", "error", "Supabase is not set up yet. See the README.");
  const name = text(form, "full_name");
  const password = String(form.get("password"));
  if (!name) back("/signup", "error", "Enter your full name.");
  if (password.length < 8) back("/signup", "error", "Password must be at least 8 characters.");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: text(form, "email"),
    password,
    options: { data: { full_name: name }, emailRedirectTo: `${await origin()}/auth/callback` },
  });
  if (error) back("/signup", "error", error.message);
  if (!data.session) back("/login", "message", "Check your email to confirm your account, then log in.");
  redirect("/student");
}

export async function forgotPassword(form: FormData) {
  if (!configured) back("/forgot-password", "error", "Supabase is not set up yet. See the README.");
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(text(form, "email"), {
    redirectTo: `${await origin()}/auth/callback?next=/reset-password`,
  });
  if (error) back("/forgot-password", "error", error.message);
  back("/forgot-password", "message", "If that email has an account, a reset link is on its way. Open it on this same device.");
}

export async function resetPassword(form: FormData) {
  const password = String(form.get("password"));
  if (password.length < 8) back("/reset-password", "error", "Password must be at least 8 characters.");
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) back("/reset-password", "error", error.message);
  await supabase.auth.signOut();
  back("/login", "message", "Password changed. Log in with the new one.");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// The database rules (not these functions) decide who is allowed to do the following.
export async function createAssignment(form: FormData) {
  const supabase = await createClient();
  const due = text(form, "due_at");
  const { error } = await supabase.from("assignments").insert({
    title: text(form, "title"),
    instructions: text(form, "instructions"),
    max_score: Number(form.get("max_score")) || 100,
    due_at: due ? `${due}:00+01:00` : null, // Nigeria time
    class_id: text(form, "class_id") || null,
    course_id: text(form, "course_id") || null,
    term_id: text(form, "term_id") || null,
  });
  if (error) back("/teacher/assignments", "error", error.message);
  revalidatePath("/teacher/assignments");
  back("/teacher/assignments", "message", "Assignment published.");
}

export async function deleteAssignment(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("assignments").delete().eq("id", text(form, "id"));
  if (error) back("/teacher/assignments", "error", "Cannot delete an assignment that students have already submitted.");
  revalidatePath("/teacher/assignments");
  back("/teacher/assignments", "message", "Assignment deleted.");
}

export async function markSubmission(form: FormData) {
  const supabase = await createClient();
  const id = text(form, "id");
  const { data, error } = await supabase
    .from("submissions")
    .update({ score: Number(form.get("score")), corrections: text(form, "corrections"), feedback: text(form, "feedback") })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) back(`/teacher/submissions/${id}`, "error", error?.message ?? "Could not save the mark.");
  revalidatePath("/teacher", "layout");
  back(`/teacher/submissions/${id}`, "message", "Mark saved. The student can see it now.");
}

export async function updateStudentProfile(form: FormData) {
  const supabase = await createClient();
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) redirect("/login");
  const full_name = text(form, "full_name");
  const phone = text(form, "phone");
  if (full_name.length < 2 || full_name.length > 120) back("/student/profile", "error", "Enter a valid full name.");
  const { error } = await supabase.from("profiles").update({ full_name, phone }).eq("id", user.user.id);
  if (error) back("/student/profile", "error", error.message);
  revalidatePath("/student", "layout");
  back("/student/profile", "message", "Profile updated.");
}

export async function createClass(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("classes").insert({ name: text(form, "name"), description: text(form, "description") });
  if (error) back("/admin/academics", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/academics", "message", "Class created.");
}

export async function createCourse(form: FormData) {
  const supabase = await createClient();
  const classId = text(form, "class_id");
  const { error } = await supabase.from("courses").insert({ title: text(form, "title"), description: text(form, "description"), class_id: classId || null });
  if (error) back("/admin/academics", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/academics", "message", "Course created.");
}

export async function assignStudentClass(form: FormData) {
  const supabase = await createClient();
  const studentId = text(form, "student_id");
  const classId = text(form, "class_id");
  const { error } = await supabase.from("profiles").update({ class_id: classId || null }).eq("id", studentId);
  if (error) back("/admin/students", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/students", "message", "Student class updated.");
}

export async function changeUserRole(form: FormData) {
  const supabase = await createClient();
  const id = text(form, "user_id");
  const role = text(form, "role");
  if (!["student", "teacher", "admin"].includes(role)) back("/admin/students", "error", "Invalid role.");
  const { error } = await supabase.from("profiles").update({ role }).eq("id", id);
  if (error) back("/admin/students", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/students", "message", "User role updated.");
}

export async function createAcademicTerm(form: FormData) {
  const supabase = await createClient();
  const { data: current } = await supabase.from("academic_terms").select("id").eq("is_current", true);
  if (current?.length) await supabase.from("academic_terms").update({ is_current: false }).in("id", current.map((x) => x.id));
  const { error } = await supabase.from("academic_terms").insert({ name: text(form, "name"), starts_on: text(form, "starts_on"), ends_on: text(form, "ends_on"), is_current: form.get("is_current") === "on" });
  if (error) back("/admin/terms", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/terms", "message", "Academic term created.");
}

export async function markNotificationRead(form: FormData) {
  const supabase = await createClient();
  const id = text(form, "id");
  const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
  if (error) back("/student/notifications", "error", error.message);
  revalidatePath("/student/notifications");
  back("/student/notifications", "message", "Notification marked as read.");
}

export async function enrollStudentInCourse(form: FormData) {
  const supabase = await createClient();
  const studentId = text(form, "student_id");
  const courseId = text(form, "course_id");
  const termId = text(form, "term_id");
  const { error } = await supabase.from("enrollments").insert({ student_id: studentId, course_id: courseId, term_id: termId || null });
  if (error) back("/admin/academics", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/academics", "message", "Student enrolled in course.");
}

export async function updateClass(form: FormData) {
  const supabase = await createClient();
  const id = text(form, "id");
  const { error } = await supabase.from("classes").update({ name: text(form, "name"), description: text(form, "description") }).eq("id", id);
  if (error) back("/admin/academics", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/academics", "message", "Class updated.");
}
export async function deleteClass(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("classes").delete().eq("id", text(form, "id"));
  if (error) back("/admin/academics", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/academics", "message", "Class deleted. Linked students and courses are now unassigned.");
}
export async function updateCourse(form: FormData) {
  const supabase = await createClient();
  const id = text(form, "id");
  const { error } = await supabase.from("courses").update({ title: text(form, "title"), description: text(form, "description"), class_id: text(form, "class_id") || null }).eq("id", id);
  if (error) back("/admin/academics", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/academics", "message", "Course updated.");
}
export async function deleteCourse(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("courses").delete().eq("id", text(form, "id"));
  if (error) back("/admin/academics", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/academics", "message", "Course deleted. Existing assignment links will be cleared.");
}

export async function updateAcademicTerm(form: FormData) {
  const supabase = await createClient();
  const id = text(form, "id");
  const isCurrent = form.get("is_current") === "on";
  if (isCurrent) await supabase.from("academic_terms").update({ is_current: false }).neq("id", id);
  const { error } = await supabase.from("academic_terms").update({ name: text(form, "name"), starts_on: text(form, "starts_on"), ends_on: text(form, "ends_on"), is_current: isCurrent }).eq("id", id);
  if (error) back("/admin/terms", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/terms", "message", "Academic term updated.");
}
export async function deleteAcademicTerm(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("academic_terms").delete().eq("id", text(form, "id"));
  if (error) back("/admin/terms", "error", error.message);
  revalidatePath("/admin", "layout");
  back("/admin/terms", "message", "Academic term deleted.");
}
