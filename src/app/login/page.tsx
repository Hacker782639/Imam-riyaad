import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { PasswordField } from "@/components/password-field";
import { SubmitButton } from "@/components/submit-button";
import { login } from "@/app/actions";

export const metadata = { title: "Log in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  return (
    <AuthCard title="Welcome back" subtitle="Log in to the Qur'an Academy." {...await searchParams}>
      <form action={login} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" />
        </div>
        <PasswordField />
        <SubmitButton>Log in</SubmitButton>
      </form>
      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm font-semibold text-brand-700">
        <Link href="/forgot-password">Forgot password?</Link>
        <Link href="/signup">Create student account</Link>
      </div>
    </AuthCard>
  );
}
