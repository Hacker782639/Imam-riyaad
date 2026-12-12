import { AuthCard } from "@/components/auth-card";
import { PasswordField } from "@/components/password-field";
import { SubmitButton } from "@/components/submit-button";
import { resetPassword } from "@/app/actions";

export const metadata = { title: "New password" };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <AuthCard title="New password" subtitle="Choose a new password." {...await searchParams}>
      <form action={resetPassword} className="space-y-4">
        <PasswordField label="New password" isNew />
        <SubmitButton>Save password</SubmitButton>
      </form>
    </AuthCard>
  );
}
