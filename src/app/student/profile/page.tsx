import { updateStudentProfile } from "@/app/actions";
import { Notice, PageTitle } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { requireRole } from "@/lib/auth";

export const metadata = { title: "My profile" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { supabase, profile } = await requireRole("student");

  const { data } = await supabase
    .from("profiles")
    .select("full_name, phone, class_id")
    .eq("id", profile.id)
    .single();

  let className = "Not assigned yet";

  if (data?.class_id) {
    const { data: classData } = await supabase
      .from("classes")
      .select("name")
      .eq("id", data.class_id)
      .maybeSingle();

    className = classData?.name ?? "Not assigned yet";
  }

  return (
    <>
      <PageTitle
        title="My profile"
        subtitle="Keep your student contact information up to date."
      />
      <Notice {...(await searchParams)} />
      <form action={updateStudentProfile} className="card space-y-4">
        <label className="label">
          Full name
          <input
            name="full_name"
            required
            maxLength={120}
            defaultValue={data?.full_name ?? profile.full_name}
            className="input"
          />
        </label>

        <label className="label">
          Phone number
          <input
            name="phone"
            type="tel"
            maxLength={30}
            defaultValue={data?.phone ?? ""}
            className="input"
          />
        </label>

        <div className="rounded-xl bg-brand-50 p-4 text-sm text-brand-900">
          Class: {className}
        </div>

        <SubmitButton>Save profile</SubmitButton>
      </form>
    </>
  );
}
