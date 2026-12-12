import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { SubmitButton } from "@/components/submit-button";
import { forgotPassword } from "@/app/actions";

export const metadata = { title: "Forgot password" };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  return (
    <AuthCard title="Forgot password" subtitle="We will email you a reset link." {...await searchParams}>
      <form action={forgotPassword} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" />
        </div>
        <SubmitButton>Send reset link</SubmitButton>
      </form>
      <p className="mt-5 text-sm"><Link href="/login" className="font-bold text-brand-700">Back to log in</Link></p>
    </AuthCard>
  );
}
