import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { PasswordField } from "@/components/password-field";
import { SubmitButton } from "@/components/submit-button";
import { signup } from "@/app/actions";

export const metadata = { title: "Sign up" };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  return (
    <AuthCard title="Join the Academy" subtitle="Create your student account." {...await searchParams}>
      <form action={signup} className="space-y-4">
        <div>
          <label htmlFor="full_name" className="label">Full name</label>
          <input id="full_name" name="full_name" autoComplete="name" required maxLength={120} className="input" />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" />
        </div>
        <PasswordField isNew />
        <SubmitButton>Create account</SubmitButton>
      </form>
      <p className="mt-5 text-sm">Already registered? <Link href="/login" className="font-bold text-brand-700">Log in</Link></p>
    </AuthCard>
  );
}
